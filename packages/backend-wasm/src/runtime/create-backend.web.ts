import { createConfiguredGf } from "../domains/configured-gf.js";
import { createUserGf } from "../domains/user-gf.js";
import type { SpiceBackend } from "@rybosome/tspice-backend-contract";

import type { EmscriptenModule } from "../lowlevel/exports.js";
import * as emscriptenExports from "../lowlevel/exports.js";

import { createStringsApi } from "../domains/strings.js";
import { createCoordsVectorsApi } from "../domains/coords-vectors.js";
import {
  createCellsWindowsApi,
  createCellsWindowsKitApi,
} from "../domains/cells-windows.js";
import { createEphemerisApi } from "../domains/ephemeris.js";
import { createFramesApi } from "../domains/frames.js";
import { createGeometryApi } from "../domains/geometry.js";
import { createGeometryGfApi } from "../domains/geometry-gf.js";
import { createIdsNamesApi } from "../domains/ids-names.js";
import { createKernelsApi } from "../domains/kernels.js";
import { createKernelPoolApi } from "../domains/kernel-pool.js";
import {
  createTimeApi,
  createTimeKitApi,
  getToolkitVersion,
} from "../domains/time.js";
import { createFileIoApi, createFileIoKitApi } from "../domains/file-io.js";
import { createErrorApi } from "../domains/error.js";
import { createDskApi } from "../domains/dsk.js";
import { createEkApi } from "../domains/ek.js";

import { createWasmFs, resolveKernelPath } from "./fs.js";
import { createSpiceHandleRegistry } from "./spice-handles.js";
import { createVirtualOutputRegistry } from "./virtual-outputs.js";

export type { CreateWasmBackendOptions } from "./create-backend-options.js";
import type { CreateWasmBackendOptions } from "./create-backend-options.js";

export const WASM_JS_FILENAME = "tspice_backend_wasm.web.js" as const;
export const WASM_BINARY_FILENAME = "tspice_backend_wasm.wasm" as const;

/** Create a {@link SpiceBackend} implementation backed by WASM (web/runtime loader). */
export async function createWasmBackend(
  options: CreateWasmBackendOptions = {},
): Promise<SpiceBackend & { kind: "wasm" }> {
  // NOTE: Keep this as a literal string so bundlers (Vite) don't generate a
  // runtime glob map for *every* file in this directory (including *.d.ts.map),
  // which can lead to JSON being imported as an ESM module.
  const wasmUrl =
    options.wasmUrl?.toString() ??
    // NOTE: Inline blob workers set `options.wasmUrl` explicitly, since
    // `import.meta.url` will be `blob:` for the worker entry module.
    new URL("../tspice_backend_wasm.wasm", import.meta.url).href;

  const URL_SCHEME_RE = /^[A-Za-z][A-Za-z\d+.-]*:/;
  const WINDOWS_DRIVE_PATH_RE = /^[A-Za-z]:[\\/]/;

  const hasUrlScheme = (value: string): boolean =>
    URL_SCHEME_RE.test(value) && !WINDOWS_DRIVE_PATH_RE.test(value);

  if (hasUrlScheme(wasmUrl)) {
    const u = new URL(wasmUrl);

    // In web builds, `blob:` URLs are a real-world possibility (some bundlers and
    // runtime loaders produce them). `data:` is also generally fetchable.
    const allowedProtocols = new Set<string>([
      "http:",
      "https:",
      "file:",
      "blob:",
      "data:",
    ]);

    if (!allowedProtocols.has(u.protocol)) {
      throw new Error(
        `Unsupported wasmUrl scheme '${u.protocol}'. Expected http(s) URL, file:// URL, blob: URL, data: URL, or a filesystem path.`,
      );
    }
  }

  let createEmscriptenModule: (
    opts: Record<string, unknown>,
  ) => Promise<unknown>;
  try {
    // NOTE: This must be a literal import path so bundlers like Vite don't
    // rewrite the glue JS into an asset URL module (via `new URL(..., import.meta.url)`
    // + `?url`) which breaks `import()`.
    ({ default: createEmscriptenModule } =
      (await import("../tspice_backend_wasm.web.js")) as {
        default: (opts: Record<string, unknown>) => Promise<unknown>;
      });
  } catch (error) {
    throw new Error(
      `Failed to load tspice WASM glue (../${WASM_JS_FILENAME}): ${String(error)}`,
    );
  }

  const wasmLocator = wasmUrl;

  let module: EmscriptenModule;
  try {
    module = (await createEmscriptenModule({
      locateFile(path: string, prefix: string) {
        if (path === WASM_BINARY_FILENAME) {
          return wasmLocator;
        }
        return `${prefix}${path}`;
      },
    })) as EmscriptenModule;
  } catch (error) {
    throw new Error(
      `Failed to initialize tspice WASM module (wasmUrl=${wasmUrl}): ${String(error)}`,
    );
  }

  const validateEmscriptenModule = options.validateEmscriptenModule ?? true;
  if (validateEmscriptenModule) {
    emscriptenExports.assertEmscriptenModule(module);
  }

  // The toolkit version is constant for the lifetime of a loaded module.
  const toolkitVersion = getToolkitVersion(module);

  const fsApi = createWasmFs(module);
  const spiceHandles = createSpiceHandleRegistry();
  const virtualOutputs = createVirtualOutputRegistry();
  const timeApi = createTimeApi(module, toolkitVersion);
  const fileIoApi = createFileIoApi(module, spiceHandles, virtualOutputs);

  const userGf = createUserGf(module);
  const configured = createConfiguredGf(module);
  const backend = {
    asyncRaw: {
      ...userGf.asynchronous,
      gfevnt: async (
        ...args: Parameters<
          import("@rybosome/tspice-backend-contract").GeometryGfApi["gfevnt"]
        >
      ) => {
        await configured.gfevnt(true, module._tspice_gfevnt, ...args);
      },
      gffove: async (
        ...args: Parameters<
          import("@rybosome/tspice-backend-contract").GeometryGfApi["gffove"]
        >
      ) => {
        await configured.gffove(true, module._tspice_gffove, ...args);
      },
      gfocce: async (
        ...args: Parameters<
          import("@rybosome/tspice-backend-contract").GeometryGfApi["gfocce"]
        >
      ) => {
        await configured.gfocce(true, module._tspice_gfocce, ...args);
      },
    },
    kind: "wasm",
    raw: {
      ...timeApi,
      ...createKernelsApi(module, fsApi),
      ...createKernelPoolApi(module),
      ...createIdsNamesApi(module),
      ...createFramesApi(module, spiceHandles, virtualOutputs),
      ...createEphemerisApi(module, spiceHandles, virtualOutputs),
      ...createGeometryApi(module),
      ...createGeometryGfApi(module, userGf),
      ...createStringsApi(module),
      ...createCoordsVectorsApi(module),
      ...fileIoApi,
      ...createErrorApi(module),
      ...createCellsWindowsApi(module),
      ...createEkApi(module, spiceHandles),
      ...createDskApi(module, spiceHandles),
    },
    kit: {
      ...createTimeKitApi(toolkitVersion),
      ...createFileIoKitApi(module, virtualOutputs),
      ...createCellsWindowsKitApi(module),
    },
  } satisfies SpiceBackend;

  Object.defineProperties(backend.raw, {
    __stageVirtualFileForFileIo: {
      value: (virtualPath: string, bytes: Uint8Array) => {
        fsApi.writeFile(resolveKernelPath(virtualPath), bytes);
      },
      enumerable: false,
    },
    __deleteVirtualFileForFileIo: {
      value: (virtualPath: string) => {
        const resolved = resolveKernelPath(virtualPath);
        try {
          module.FS.unlink(resolved);
        } catch (error) {
          const anyErr = error as { code?: unknown; message?: unknown };
          const msg = typeof anyErr.message === "string" ? anyErr.message : "";
          if (anyErr.code === "ENOENT" || /ENOENT/i.test(msg)) {
            return;
          }
          throw error;
        }
      },
      enumerable: false,
    },
  });

  return backend;
}
