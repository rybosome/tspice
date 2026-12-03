# Node (native backend)

In Node, you can choose between:

- **Native backend** (`backend: "node"`) loads a platform-specific addon and can read kernel files from disk.
- **WASM backend** (`backend: "wasm"`) uses a prebuilt WebAssembly module and stages kernel bytes in a virtual filesystem.

## Native backend

```ts
import { spiceClients } from "@rybosome/tspice";

const { spice, dispose } = await spiceClients.toSync({ backend: "node" });

try {
  console.log(spice.raw.tkvrsn("TOOLKIT"));
} finally {
  await dispose();
}
```

See the [platform matrix](/guide/getting-started#backend-and-platform-matrix) for the native packages that npm can install.

For a broader error catalog (native addon resolution, wasm fallback, kernel preload/fetch issues), see [/guide/troubleshooting](/guide/troubleshooting).

## Loading kernels from the filesystem

With the native backend, kernels can be loaded directly from absolute filesystem paths (no URL hosting required):

```ts
import { spiceClients } from "@rybosome/tspice";

const { spice, dispose } = await spiceClients.toSync({ backend: "node" });

try {
  spice.kit.loadKernel("/abs/path/to/naif0012.tls");
  console.log(spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC"));
} finally {
  await dispose();
}
```

Kernel preloading via `.withKernels(pack)` fetches bytes via `fetch`, so it’s best when kernels are hosted at URLs.

## WASM backend

If you don’t want native addons, the WASM backend works in Node too:

```ts
import { spiceClients } from "@rybosome/tspice";

const { spice, dispose } = await spiceClients.toAsync({ backend: "wasm" });

try {
  console.log(await spice.kit.toolkitVersion());
} finally {
  await dispose();
}
```

## Notes

- `@rybosome/tspice` is **ESM-only**. In CommonJS, use `await import("@rybosome/tspice")`.
- `.withKernels(pack)` preloads kernels with `fetch()`. In Node, use absolute kernel URLs or an absolute directory URL in `pack.baseUrl`.
