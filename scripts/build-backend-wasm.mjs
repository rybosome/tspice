import { stageLegacyGeometry } from "./stage-legacy-geometry.mjs";
import { stageLegacyPlates } from "./stage-legacy-plates.mjs";
import { stageUserDerivative } from "./stage-user-derivative.mjs";
import { execFileSync } from "node:child_process";
import { stageCheckedTextSources } from "./checked-text-sources.mjs";
import fs from "node:fs";
import { stageAberrationCache } from "./stage-aberration-cache.mjs";
import { stageCheckedGeometrySources } from "./checked-geometry-sources.mjs";
import { stageGfSignalFlag } from "./stage-gf-signal-flag.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  WASM_BINARY_FILENAME,
  WASM_NODE_JS_FILENAME,
  WASM_WEB_JS_FILENAME,
  rewriteQuotedWasmBasename,
} from "./backend-wasm-assets.mjs";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

const WASM_MEMORY_PAGE_BYTES = 64 * 1024;
const DEFAULT_WASM_INITIAL_MEMORY_BYTES = 128 * 1024 * 1024;

function readWasmInitialMemoryBytes() {
  const raw = process.env.TSPICE_WASM_INITIAL_MEMORY;
  if (raw == null || raw.trim() === "") {
    console.log(
      `Using default wasm INITIAL_MEMORY=${DEFAULT_WASM_INITIAL_MEMORY_BYTES} bytes (set TSPICE_WASM_INITIAL_MEMORY to override)`,
    );
    return DEFAULT_WASM_INITIAL_MEMORY_BYTES;
  }

  if (!/^[0-9]+$/.test(raw.trim())) {
    throw new Error(
      `TSPICE_WASM_INITIAL_MEMORY must be a positive integer (bytes). Got: ${JSON.stringify(raw)}`,
    );
  }

  const bytes = Number.parseInt(raw, 10);
  if (!Number.isSafeInteger(bytes) || bytes <= 0) {
    throw new Error(
      `TSPICE_WASM_INITIAL_MEMORY must be a positive integer (bytes). Got: ${JSON.stringify(raw)}`,
    );
  }

  if (bytes % WASM_MEMORY_PAGE_BYTES !== 0) {
    throw new Error(
      `TSPICE_WASM_INITIAL_MEMORY must be ${WASM_MEMORY_PAGE_BYTES}-byte (64KiB) aligned. Got: ${bytes}`,
    );
  }

  console.log(
    `Using wasm INITIAL_MEMORY=${bytes} bytes from TSPICE_WASM_INITIAL_MEMORY`,
  );
  return bytes;
}

const wasmInitialMemoryBytes = readWasmInitialMemoryBytes();

const cspiceManifestPath = path.join(
  repoRoot,
  "scripts",
  "cspice.manifest.json",
);
const { toolkitVersion } = JSON.parse(
  fs.readFileSync(cspiceManifestPath, "utf8"),
);

const cspiceSourceRoot = path.join(
  repoRoot,
  ".cache",
  "cspice",
  toolkitVersion,
  "source",
  "cspice",
);

execFileSync(
  "node",
  [path.join(repoRoot, "scripts", "fetch-cspice.mjs"), "--source"],
  {
    cwd: repoRoot,
    stdio: "inherit",
  },
);

const wasmBuildCacheDir = path.join(repoRoot, ".cache");
fs.mkdirSync(wasmBuildCacheDir, { recursive: true });

const wasmBuildDir = path.join(wasmBuildCacheDir, "wasm-build");
// This directory contains locally staged CSPICE sources (including patched copies).
// It must never be committed.
{
  function isSubdir(parent, child) {
    const rel = path.relative(parent, child);
    if (rel === "") {
      return false;
    }
    if (
      rel === ".." ||
      rel.startsWith(`..${path.sep}`) ||
      path.isAbsolute(rel)
    ) {
      return false;
    }
    return true;
  }

  const cacheRoot = path.resolve(wasmBuildCacheDir);
  const buildRoot = path.resolve(wasmBuildDir);
  if (!isSubdir(cacheRoot, buildRoot)) {
    throw new Error(
      `Expected wasm build dir to be under ${cacheRoot}, got: ${buildRoot}`,
    );
  }
}
fs.rmSync(wasmBuildDir, { recursive: true, force: true });
fs.mkdirSync(wasmBuildDir, { recursive: true });

// All CSPICE patching happens in this build tree; the downloaded sources remain untouched.
const patchedCspiceSourceRoot = path.join(wasmBuildDir, "cspice");
fs.cpSync(cspiceSourceRoot, patchedCspiceSourceRoot, { recursive: true });

stageUserDerivative(
  path.join(cspiceSourceRoot, "src/cspice"),
  path.join(patchedCspiceSourceRoot, "src/cspice"),
);

const shimSources = [
  path.join(repoRoot, "packages", "backend-shim-c", "src", "errors.c"),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "handle_validation.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "kernels.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "kernel_pool.c",
  ),
  path.join(repoRoot, "packages", "backend-shim-c", "src", "domains", "time.c"),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "ids_names.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "frames.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "ephemeris.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "geometry.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "geometry_gf.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "strings.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "coords_vectors.c",
  ),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "file_io.c",
  ),
  path.join(repoRoot, "packages", "backend-shim-c", "src", "domains", "ek.c"),
  path.join(
    repoRoot,
    "packages",
    "backend-shim-c",
    "src",
    "domains",
    "cells_windows.c",
  ),
  path.join(repoRoot, "packages", "backend-shim-c", "src", "domains", "dsk.c"),
];
const shimIncludeDir = path.join(
  repoRoot,
  "packages",
  "backend-shim-c",
  "include",
);
const outputDir = path.join(repoRoot, "packages", "backend-wasm", "emscripten");
const outputWebJsPath = path.join(outputDir, WASM_WEB_JS_FILENAME);
const outputNodeJsPath = path.join(outputDir, WASM_NODE_JS_FILENAME);

for (const shimPath of shimSources) {
  if (!fs.existsSync(shimPath)) {
    throw new Error(`Missing shared shim C file at ${shimPath}`);
  }
}

const cspiceSrcDir = path.join(patchedCspiceSourceRoot, "src");
const cspiceCspiceDir = path.join(cspiceSrcDir, "cspice");
const cspiceCsupportDir = path.join(cspiceSrcDir, "csupport");

stageCheckedTextSources(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);
stageAberrationCache(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);

stageCheckedGeometrySources(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);

stageLegacyGeometry(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);

stageGfSignalFlag(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);

function patchReturnInt(filePath, symbol, indentation = "") {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const original = fs.readFileSync(filePath, "utf8");
  let contents = original;

  if (!original.includes(symbol)) {
    throw new Error(`Expected to find ${symbol} in ${filePath} but did not`);
  }

  const needsPatch =
    new RegExp(`\\bvoid\\s+${symbol}\\s*\\(`, "g").test(original) ||
    new RegExp(`\\bVOID\\s+${symbol}\\s*\\(`, "g").test(original) ||
    (symbol === "s_cat" && /\bVOID\s*\n/.test(original));

  contents = contents.replaceAll(
    new RegExp(`\\bvoid\\s+${symbol}\\s*\\(`, "g"),
    `int ${symbol}(`,
  );
  contents = contents.replaceAll(
    new RegExp(`\\bVOID\\s+${symbol}\\s*\\(`, "g"),
    `int ${symbol}(`,
  );

  if (symbol === "s_cat") {
    contents = contents.replace(/\bVOID\s*\n/, "int\n");
  }

  if (!contents.includes(`return 0;`)) {
    const idx = contents.lastIndexOf("}");
    if (idx === -1) {
      throw new Error(`Failed to patch ${filePath}: missing closing brace`);
    }
    contents = `${contents.slice(0, idx)}${indentation}return 0;\n${contents.slice(idx)}`;
  }

  if (contents !== original) {
    console.log(`Patched ${symbol} in ${filePath}`);
    fs.writeFileSync(filePath, contents);
  } else if (needsPatch) {
    throw new Error(
      `Expected to patch ${symbol} in ${filePath}, but no changes were made`,
    );
  }
}

stageLegacyPlates(
  path.join(cspiceSourceRoot, "src", "cspice"),
  cspiceCspiceDir,
);

patchReturnInt(path.join(cspiceCspiceDir, "s_copy.c"), "s_copy", "\t");
patchReturnInt(path.join(cspiceCspiceDir, "s_cat.c"), "s_cat", "\t");
patchReturnInt(path.join(cspiceCspiceDir, "getenv_.c"), "getenv_", "   ");
patchReturnInt(path.join(cspiceCspiceDir, "rsfe.c"), "zzsetnnread_", "   ");

{
  const ef1ascPath = path.join(cspiceCspiceDir, "ef1asc_.c");
  if (fs.existsSync(ef1ascPath)) {
    const original = fs.readFileSync(ef1ascPath, "utf8");
    const contents = original.replaceAll(
      /\bextern\s+void\s+s_copy\s*\(/g,
      "extern int s_copy(",
    );
    if (contents !== original) {
      console.log(`Patched s_copy declaration in ${ef1ascPath}`);
      fs.writeFileSync(ef1ascPath, contents);
    }
  }
}

function collectCFiles(dir) {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectCFiles(entryPath));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith(".c")) {
      out.push(entryPath);
    }
  }
  return out;
}

const sources = [
  ...shimSources,
  ...collectCFiles(cspiceCspiceDir),
  ...collectCFiles(cspiceCsupportDir),
];

const includeDirs = [
  shimIncludeDir,
  path.join(patchedCspiceSourceRoot, "include"),
  cspiceSrcDir,
  cspiceCspiceDir,
  cspiceCsupportDir,
].flatMap((dir) => ["-I", dir]);

fs.mkdirSync(outputDir, { recursive: true });

const exportedRuntimeMethods = [
  "ccall",
  "UTF8ToString",
  "stringToUTF8",
  "lengthBytesUTF8",
  "FS",
  "HEAP8",
  "HEAPU8",
  "HEAP16",
  "HEAPU16",
  "HEAP32",
  "HEAPU32",
  "HEAPF32",
  "HEAPF64",
];

const exportedFunctions = [
  // --- error/status utilities ---
  "_tspice_get_last_error_short",
  "_tspice_get_last_error_long",
  "_tspice_get_last_error_trace",
  "_tspice_erract",
  "_tspice_errdev",
  "_tspice_errprt",
  "_tspice_trcoff",
  "_tspice_errch",
  "_tspice_errdp",
  "_tspice_errint",
  "_tspice_qcktrc",
  "_tspice_return",
  "_tspice_trcdep",
  "_tspice_trcnam",
  "_tspice_failed",
  "_tspice_reset",
  "_tspice_getmsg",
  "_tspice_setmsg",
  "_tspice_sigerr",
  "_tspice_chkin",
  "_tspice_chkout",

  // --- kernels ---
  "_tspice_pi",
  "_tspice_twopi",
  "_tspice_halfpi",
  "_tspice_dpr",
  "_tspice_rpd",
  "_tspice_spd",
  "_tspice_j2000",
  "_tspice_j1900",
  "_tspice_b1950",
  "_tspice_clight",
  "_tspice_dpmax",
  "_tspice_dpmin",
  "_tspice_intmax",
  "_tspice_intmin",
  "_tspice_b1900",
  "_tspice_j1950",
  "_tspice_j2100",
  "_tspice_jyear",
  "_tspice_tyear",
  "_tspice_tkvrsn_toolkit",
  "_tspice_furnsh",
  "_tspice_unload",
  "_tspice_kclear",
  "_tspice_kplfrm",
  "_tspice_ktotal",
  "_tspice_kdata",
  // NOTE: not required by the TS bindings, but handy for debugging.
  "_tspice_ktotal_all",

  // --- file i/o primitives ---
  "_tspice_rdtext",
  "_tspice_putcml",
  "_tspice_text_owner",
  "_tspice_release_text_owner",
  "_tspice_exists",
  "_tspice_getfat",

  // --- DAF ---
  "_tspice_dafac",
  "_tspice_dafdc",
  "_tspice_dafec",
  "_tspice_dafrs",
  "_tspice_dafps",
  "_tspice_dafus",
  "_tspice_dafgsr",
  "_tspice_dafrfr",
  "_tspice_dafrda",
  "_tspice_dafgda",
  "_tspice_dafbbs",
  "_tspice_dafcs",
  "_tspice_daffpa",
  "_tspice_dafgh",
  "_tspice_dafgn",
  "_tspice_dafgs",
  "_tspice_dafhsf",
  "_tspice_dafopw",
  "_tspice_dafopr",
  "_tspice_dafcls",
  "_tspice_dafbfs",
  "_tspice_daffna",

  // --- DAS ---
  "_tspice_dasac",
  "_tspice_dasdc",
  "_tspice_dasec",
  "_tspice_dasadc",
  "_tspice_dasadd",
  "_tspice_dasadi",
  "_tspice_dasrdc",
  "_tspice_dasrdd",
  "_tspice_dasrdi",
  "_tspice_dasudc",
  "_tspice_dasudd",
  "_tspice_dasudi",
  "_tspice_dasonw",
  "_tspice_dasops",
  "_tspice_dasopw",
  "_tspice_dashfn",
  "_tspice_dashfs",
  "_tspice_daslla",
  "_tspice_dasllc",
  "_tspice_dasrfr",
  "_tspice_daswbr",
  "_tspice_dasopr",
  "_tspice_dascls",

  // --- DLA (DAS-backed) ---
  "_tspice_dlaopn",
  "_tspice_dlabbs",
  "_tspice_dlabns",
  "_tspice_dlaens",
  "_tspice_dlafps",
  "_tspice_dlabfs",
  "_tspice_dlafns",
  "_tspice_dlacls",

  // --- EK ---
  "_tspice_ekccnt",
  "_tspice_ekcii",
  "_tspice_eklef",
  "_tspice_eknelt",
  "_tspice_ekpsel",
  "_tspice_ekssum",
  "_tspice_ekuef",
  "_tspice_ekload_nseg",
  "_tspice_ekopr",
  "_tspice_ekopw",
  "_tspice_ekopn",
  "_tspice_ekcls",
  "_tspice_ekntab",
  "_tspice_ektnam",
  "_tspice_eknseg",
  "_tspice_ekfind",
  "_tspice_ekgc",
  "_tspice_ekgd",
  "_tspice_ekgi",
  "_tspice_ek_entry_extent",
  "_tspice_ekacec",
  "_tspice_ekaced",
  "_tspice_ekacei",
  "_tspice_ekrcec",
  "_tspice_ekrced",
  "_tspice_ekrcei",
  "_tspice_ekucec",
  "_tspice_ekuced",
  "_tspice_ekucei",
  "_tspice_ekops",
  "_tspice_ekbseg",
  "_tspice_ekappr",
  "_tspice_ekinsr",
  "_tspice_ekdelr",
  "_tspice_ekifld",
  "_tspice_ekacli",
  "_tspice_ekacld",
  "_tspice_ekaclc",
  "_tspice_ekffld",

  // --- DSK ---
  "_tspice_dskopn",
  "_tspice_dskmi2",
  "_tspice_dskw02",
  "_tspice_dskobj",
  "_tspice_dsksrf",
  "_tspice_illum_pl02",
  "_tspice_illum_plid_pl02",
  "_tspice_limb_pl02",
  "_tspice_llgrid_pl02",
  "_tspice_subpt_pl02",
  "_tspice_subsol_pl02",
  "_tspice_term_pl02",
  "_tspice_dskx02",
  "_tspice_dskxsi",
  "_tspice_dskxv",
  "_tspice_dskgtl",
  "_tspice_dskstl",
  "_tspice_dskgd",
  "_tspice_pltar",
  "_tspice_pltexp",
  "_tspice_pltnp",
  "_tspice_pltnrm",
  "_tspice_pltvol",
  "_tspice_dskrb2",
  "_tspice_dskd02",
  "_tspice_dski02",
  "_tspice_dskn02",
  "_tspice_dskp02",
  "_tspice_dskv02",
  "_tspice_dskz02",
  "_tspice_dskcls",
  "_tspice_dskb02",

  // --- kernel pool ---
  "_tspice_badkpv",
  "_tspice_bodvcd",
  "_tspice_bodvrd",
  "_tspice_clpool",
  "_tspice_dvpool",
  "_tspice_ldpool",
  "_tspice_lmpool",
  "_tspice_stpool",
  "_tspice_szpool",
  "_tspice_gdpool",
  "_tspice_gipool",
  "_tspice_gcpool",
  "_tspice_gnpool",
  "_tspice_dtpool",
  "_tspice_pdpool",
  "_tspice_pipool",
  "_tspice_pcpool",
  "_tspice_swpool",
  "_tspice_cvpool",
  "_tspice_expool",

  // --- time ---
  "_tspice_str2et",
  "_tspice_et2utc",
  "_tspice_timout",
  "_tspice_deltet",
  "_tspice_unitim",
  "_tspice_etcal",
  "_tspice_utc2et",
  "_tspice_tparch",
  "_tspice_tsetyr",
  "_tspice_et2lst",
  "_tspice_tparse",
  "_tspice_tpictr",
  "_tspice_timdef_get",
  "_tspice_timdef_set",
  "_tspice_scencd",
  "_tspice_scdecd",
  "_tspice_sct2e",
  "_tspice_sce2c",

  // --- ids/names ---
  "_tspice_bodn2c",
  "_tspice_bodc2n",
  "_tspice_srfc2s",
  "_tspice_srfcss",
  "_tspice_srfs2c",
  "_tspice_srfscc",
  "_tspice_bodc2s",
  "_tspice_bods2c",
  "_tspice_boddef",
  "_tspice_bodfnd",
  "_tspice_bodvar",

  // --- frames ---
  "_tspice_namfrm",
  "_tspice_frmnam",
  "_tspice_cidfrm",
  "_tspice_cnmfrm",
  "_tspice_frinfo",
  "_tspice_ccifrm",
  "_tspice_scs2e",
  "_tspice_sce2t",
  "_tspice_scfmt",
  "_tspice_scpart",
  "_tspice_sctiks",
  "_tspice_sce2s",
  "_tspice_ckgp",
  "_tspice_ckgpav",
  "_tspice_pckcls",
  "_tspice_pckcov",
  "_tspice_pckfrm",
  "_tspice_pcklof",
  "_tspice_pckopn",
  "_tspice_pckuof",
  "_tspice_pckw02",
  "_tspice_ckopn",
  "_tspice_ckcls",
  "_tspice_ckw01",
  "_tspice_ckw02",
  "_tspice_ckw03",
  "_tspice_ckw05",
  "_tspice_ckfrot",
  "_tspice_ckfxfm",
  "_tspice_ckgr02",
  "_tspice_ckgr03",
  "_tspice_ckmeta",
  "_tspice_cknr02",
  "_tspice_cknr03",
  "_tspice_cklpf",
  "_tspice_ckupf",
  "_tspice_ckobj",
  "_tspice_ckcov",
  "_tspice_bltfrm",
  "_tspice_pxfrm2",
  "_tspice_tipbod",
  "_tspice_tisbod",
  "_tspice_tkfram",
  "_tspice_xfmsta",
  "_tspice_pxform",
  "_tspice_frame",
  "_tspice_twovec",
  "_tspice_twovxf",
  "_tspice_eul2xf",
  "_tspice_xf2eul",
  "_tspice_xf2rav",
  "_tspice_rav2xf",
  "_tspice_invstm",
  "_tspice_xpose6",
  "_tspice_sxform",
  "_tspice_illumg",
  "_tspice_illumf",

  "_tspice_cgv2el",
  "_tspice_el2cgv",
  "_tspice_saelgv",
  "_tspice_pjelpl",
  "_tspice_inedpl",
  "_tspice_inelpl",
  "_tspice_npelpt",
  "_tspice_nearpt",
  "_tspice_npedln",
  "_tspice_edlimb",
  "_tspice_ednmpt",
  "_tspice_edpnt",
  "_tspice_surfnm",
  "_tspice_surfpt",
  "_tspice_nvp2pl",
  "_tspice_pl2nvp",
  "_tspice_pl2psv",
  "_tspice_psv2pl",
  "_tspice_inrypl",
  "_tspice_vprjp",
  "_tspice_vprjpi",
  "_tspice_nplnpt",
  "_tspice_nvc2pl",
  "_tspice_pl2nvc",
  // --- ephemeris ---
  "_tspice_conics",
  "_tspice_eqncpv",
  "_tspice_oscelt",
  "_tspice_oscltx",
  "_tspice_prop2b",
  "_tspice_spkcpo",
  "_tspice_spkcpt",
  "_tspice_spkcvo",
  "_tspice_spkcvt",
  "_tspice_azlcpo",
  "_tspice_spkacs",
  "_tspice_spkapo",
  "_tspice_spkapp",
  "_tspice_spkaps",
  "_tspice_spkltc",
  "_tspice_stelab",
  "_tspice_stlabx",
  "_tspice_ltime",
  "_tspice_spkezr",
  "_tspice_spkpos",
  "_tspice_spkez",
  "_tspice_spkezp",
  "_tspice_spkgeo",
  "_tspice_spkgps",
  "_tspice_getelm",
  "_tspice_evsgp4",
  "_tspice_spkssb",
  "_tspice_spkcov",
  "_tspice_spkobj",
  "_tspice_spklef",
  "_tspice_spkuef",
  "_tspice_spkpvn",
  "_tspice_spksub",
  "_tspice_spksfs",
  "_tspice_spkpds",
  "_tspice_spkuds",
  "_tspice_spkopn",
  "_tspice_spkopa",
  "_tspice_spkw02",
  "_tspice_spkw03",
  "_tspice_spkw20",
  "_tspice_spkw09",
  "_tspice_spkw12",
  "_tspice_spkw13",
  "_tspice_spkw18",
  "_tspice_spkw05",
  "_tspice_spkw10",
  "_tspice_spkw15",
  "_tspice_spkw17",
  "_tspice_spk14b",
  "_tspice_spk14a",
  "_tspice_spk14e",
  "_tspice_spkw08",
  "_tspice_spkw08_v2",
  "_tspice_spkcls",

  // --- derived geometry ---
  "_tspice_getfov",
  "_tspice_getfvn",
  "_tspice_fovray",
  "_tspice_fovtrg",
  "_tspice_dnearp",
  "_tspice_surfpv",
  "_tspice_tangpt",
  "_tspice_illum",
  "_tspice_srfxpt",
  "_tspice_subpt",
  "_tspice_subsol",
  "_tspice_edterm",
  "_tspice_phaseq",
  "_tspice_lspcn",
  "_tspice_trgsep",
  "_tspice_subpnt",
  "_tspice_subslr",
  "_tspice_latsrf",
  "_tspice_srfnrm",
  "_tspice_limbpt",
  "_tspice_termpt",
  "_tspice_sincpt",
  "_tspice_ilumin",
  "_tspice_occult",
  "_tspice_gfsstp",
  "_tspice_gfstep",
  "_tspice_gfstol",
  "_tspice_gfrefn",
  "_tspice_gfrepi",
  "_tspice_gfbail",
  "_tspice_gfclrh",
  "_tspice_gfinth",
  "_tspice_gfrepu",
  "_tspice_gfrepf",
  "_tspice_gfoclt",
  "_tspice_gfrfov",
  "_tspice_gftfov",
  "_tspice_gfpa",
  "_tspice_gfposc",
  "_tspice_gfrr",
  "_tspice_gfsntc",
  "_tspice_gfsubc",
  "_tspice_gfilum",
  "_tspice_udf",
  "_tspice_uddf",
  "_tspice_uddc",
  "_tspice_gfevnt",
  "_tspice_gffove",
  "_tspice_gfocce",
  "_tspice_gfudb",
  "_tspice_gfuds",
  "_tspice_gfsep",
  "_tspice_gfdist",

  // --- coords/vectors ---
  "_tspice_cyllat",
  "_tspice_cylrec",
  "_tspice_cylsph",
  "_tspice_latcyl",
  "_tspice_latsph",
  "_tspice_reccyl",
  "_tspice_sphcyl",
  "_tspice_sphlat",
  "_tspice_vlcom",
  "_tspice_vlcom3",
  "_tspice_vperp",
  "_tspice_vproj",
  "_tspice_vrel",
  "_tspice_vrotv",
  "_tspice_rotvec",
  "_tspice_vtmv",
  "_tspice_azlrec",
  "_tspice_recazl",
  "_tspice_pgrrec",
  "_tspice_recpgr",
  "_tspice_radrec",
  "_tspice_recrad",
  "_tspice_srfrec",
  "_tspice_brcktd",
  "_tspice_brckti",
  "_tspice_convrt",
  "_tspice_sumad",
  "_tspice_sumai",
  "_tspice_maxd",
  "_tspice_maxi",
  "_tspice_mind",
  "_tspice_mini",
  "_tspice_ducrss",
  "_tspice_dvcrss",
  "_tspice_dvdot",
  "_tspice_dvhat",
  "_tspice_dvnorm",
  "_tspice_dvsep",
  "_tspice_chbder",
  "_tspice_chbigr",
  "_tspice_chbint",
  "_tspice_chbval",
  "_tspice_polyds",
  "_tspice_rquad",
  "_tspice_hrmesp",
  "_tspice_hrmint",
  "_tspice_lgresp",
  "_tspice_lgrind",
  "_tspice_lgrint",
  "_tspice_qderiv",
  "_tspice_clearc",
  "_tspice_cleard",
  "_tspice_cleari",
  "_tspice_filld",
  "_tspice_filli",
  "_tspice_moved",
  "_tspice_eul2m",
  "_tspice_m2eul",
  "_tspice_m2q",
  "_tspice_q2m",
  "_tspice_qxq",
  "_tspice_qdq2av",
  "_tspice_raxisa",
  "_tspice_dazldr",
  "_tspice_dcyldr",
  "_tspice_dgeodr",
  "_tspice_dlatdr",
  "_tspice_dpgrdr",
  "_tspice_drdazl",
  "_tspice_drdcyl",
  "_tspice_drdgeo",
  "_tspice_drdlat",
  "_tspice_drdpgr",
  "_tspice_drdsph",
  "_tspice_dsphdr",
  "_tspice_det",
  "_tspice_diags2",
  "_tspice_ident",
  "_tspice_invert",
  "_tspice_invort",
  "_tspice_isrot",
  "_tspice_mequ",
  "_tspice_mtxm",
  "_tspice_mxmt",
  "_tspice_trace",
  "_tspice_xpose",
  "_tspice_mequg",
  "_tspice_mtxmg",
  "_tspice_mtxvg",
  "_tspice_mxmg",
  "_tspice_mxmtg",
  "_tspice_mxvg",
  "_tspice_vtmvg",
  "_tspice_xposeg",
  "_tspice_vaddg",
  "_tspice_vdistg",
  "_tspice_vdotg",
  "_tspice_vequg",
  "_tspice_vhatg",
  "_tspice_vlcomg",
  "_tspice_vminug",
  "_tspice_vnormg",
  "_tspice_vprojg",
  "_tspice_vrelg",
  "_tspice_vsclg",
  "_tspice_vsepg",
  "_tspice_vsubg",
  "_tspice_vzerog",
  "_tspice_unormg",
  "_tspice_cpos",
  "_tspice_cposr",
  "_tspice_ncpos",
  "_tspice_ncposr",
  "_tspice_pos",
  "_tspice_posr",
  "_tspice_esrchc",
  "_tspice_dp2hx",
  "_tspice_hx2dp",
  "_tspice_prsdp",
  "_tspice_prsint",
  "_tspice_repmc",
  "_tspice_repmct",
  "_tspice_repmd",
  "_tspice_repmf",
  "_tspice_repmi",
  "_tspice_repml",
  "_tspice_repmot",
  "_tspice_nextwd",
  "_tspice_nthwd",
  "_tspice_lparse",
  "_tspice_lparsm",
  "_tspice_lx4dec",
  "_tspice_lx4num",
  "_tspice_lx4sgn",
  "_tspice_lx4uns",
  "_tspice_lxqstr",
  "_tspice_cmprss",
  "_tspice_eqstr",
  "_tspice_iswhsp",
  "_tspice_lastnb",
  "_tspice_lcase",
  "_tspice_ucase",
  "_tspice_matchi",
  "_tspice_matchw",
  "_tspice_bschoc",
  "_tspice_bschoi",
  "_tspice_bsrchc",
  "_tspice_bsrchd",
  "_tspice_bsrchi",
  "_tspice_isrchc",
  "_tspice_isrchd",
  "_tspice_isrchi",
  "_tspice_isordv",
  "_tspice_orderc",
  "_tspice_orderd",
  "_tspice_orderi",
  "_tspice_reordc",
  "_tspice_reordd",
  "_tspice_reordi",
  "_tspice_reordl",
  "_tspice_shellc",
  "_tspice_shelld",
  "_tspice_shelli",
  "_tspice_lstlec",
  "_tspice_lstled",
  "_tspice_lstlei",
  "_tspice_lstltc",
  "_tspice_lstltd",
  "_tspice_lstlti",
  "_tspice_reclat",
  "_tspice_latrec",
  "_tspice_recsph",
  "_tspice_sphrec",
  "_tspice_vdist",
  "_tspice_vequ",
  "_tspice_vpack",
  "_tspice_vupack",
  "_tspice_vzero",
  "_tspice_unorm",
  "_tspice_ucrss",
  "_tspice_vsep",
  "_tspice_vnorm",
  "_tspice_vhat",
  "_tspice_vdot",
  "_tspice_vcrss",
  "_tspice_mxv",
  "_tspice_mtxv",
  "_tspice_mxm",
  "_tspice_vadd",
  "_tspice_vsub",
  "_tspice_vminus",
  "_tspice_vscl",
  "_tspice_rotate",
  "_tspice_rotmat",
  "_tspice_axisar",
  "_tspice_georec",
  "_tspice_recgeo",

  // --- cells/windows ---
  "_tspice_new_int_cell",
  "_tspice_new_double_cell",
  "_tspice_new_char_cell",
  "_tspice_new_window",
  "_tspice_free_cell",
  "_tspice_free_window",
  "_tspice_ssize",
  "_tspice_scard",
  "_tspice_card",
  "_tspice_size",
  "_tspice_valid",
  "_tspice_insrti",
  "_tspice_insrtd",
  "_tspice_appndc",
  "_tspice_appndd",
  "_tspice_appndi",
  "_tspice_elemc",
  "_tspice_elemd",
  "_tspice_elemi",
  "_tspice_diff",
  "_tspice_inter",
  "_tspice_sdiff",
  "_tspice_union",
  "_tspice_set",
  "_tspice_removc",
  "_tspice_removd",
  "_tspice_removi",
  "_tspice_ordc",
  "_tspice_ordd",
  "_tspice_ordi",
  "_tspice_copy",
  "_tspice_lparss",
  "_tspice_insrtc",
  "_tspice_cell_geti",
  "_tspice_cell_getd",
  "_tspice_cell_getc",
  "_tspice_wncomd",
  "_tspice_wncond",
  "_tspice_wndifd",
  "_tspice_wnelmd",
  "_tspice_wnexpd",
  "_tspice_wnextd",
  "_tspice_wnfild",
  "_tspice_wnfltd",
  "_tspice_wnincd",
  "_tspice_wnintd",
  "_tspice_wnreld",
  "_tspice_wnsumd",
  "_tspice_wnunid",
  "_tspice_wninsd",
  "_tspice_wncard",
  "_tspice_wnfetd",
  "_tspice_wnvald",

  // --- memory ---
  "_malloc",
  "_free",
];

const commonEmccArgs = [
  // We need C11 for shared shim sources (e.g. <stdatomic.h>).
  // `gnu11` keeps GNU extensions enabled for the upstream CSPICE sources.
  "-std=gnu11",
  "-Wno-implicit-int",
  "-O2",
  "-s",
  "ASYNCIFY=1",
  "-s",
  "ASYNCIFY_IMPORTS=['tspice_host_gf_callback','tspice_host_gf_control']",
  "-s",
  "MODULARIZE=1",
  "-s",
  "EXPORT_ES6=1",
  "-s",
  "ALLOW_MEMORY_GROWTH=1",
  // N0067's DSK ray traversal uses an 88,336-byte frame in this toolchain.
  // Reserve space for its nested callers and check every stack adjustment.
  "-s",
  "STACK_SIZE=2097152",
  "-s",
  "STACK_OVERFLOW_CHECK=2",
  "-s",
  // Some Emscripten toolchains require initial memory to cover static data.
  // (ALLOW_MEMORY_GROWTH does not help at link time.)
  // Default: 128MiB. Override with TSPICE_WASM_INITIAL_MEMORY (bytes, 64KiB-aligned).
  `INITIAL_MEMORY=${wasmInitialMemoryBytes}`,
  "-s",
  "FORCE_FILESYSTEM=1",
  "-s",
  `EXPORTED_RUNTIME_METHODS=['${exportedRuntimeMethods.join("','")}']`,
  "-s",
  `EXPORTED_FUNCTIONS=['${exportedFunctions.join("','")}']`,
];

function runEmcc({ environment, outputJsPath }) {
  execFileSync(
    "emcc",
    [
      ...commonEmccArgs,
      "-s",
      `ENVIRONMENT=${environment}`,
      "-o",
      outputJsPath,
      ...includeDirs,
      ...sources,
    ],
    {
      cwd: repoRoot,
      stdio: "inherit",
    },
  );
}

runEmcc({ environment: "web,worker", outputJsPath: outputWebJsPath });
runEmcc({ environment: "node", outputJsPath: outputNodeJsPath });

const outputWebWasmPath = outputWebJsPath.replace(/\.js$/, ".wasm");
const outputNodeWasmPath = outputNodeJsPath.replace(/\.js$/, ".wasm");
const outputWasmPath = path.join(outputDir, WASM_BINARY_FILENAME);

if (!fs.existsSync(outputWebWasmPath)) {
  throw new Error(
    `Expected Emscripten to write ${outputWebWasmPath} but it was missing`,
  );
}
if (!fs.existsSync(outputNodeWasmPath)) {
  throw new Error(
    `Expected Emscripten to write ${outputNodeWasmPath} but it was missing`,
  );
}

// emcc derives the wasm filename from the JS glue output filename (e.g. *.web.wasm / *.node.wasm).
// Keep a single checked-in wasm artifact, and patch both JS outputs to reference it.
{
  const web = fs.readFileSync(outputWebWasmPath);
  const node = fs.readFileSync(outputNodeWasmPath);
  if (web.length !== node.length || !web.equals(node)) {
    throw new Error(
      `Expected web/node wasm outputs to be identical, but they differ:\n` +
        `- ${outputWebWasmPath}\n` +
        `- ${outputNodeWasmPath}`,
    );
  }
}

fs.copyFileSync(outputWebWasmPath, outputWasmPath);

{
  const webWasmBasename = path.basename(outputWebWasmPath);
  const nodeWasmBasename = path.basename(outputNodeWasmPath);

  const patchWasmBasename = (jsPath, oldBasename) => {
    const jsContents = fs.readFileSync(jsPath, "utf8");

    // Only patch quoted occurrences of the derived wasm filename.
    const patched = rewriteQuotedWasmBasename(
      jsContents,
      oldBasename,
      WASM_BINARY_FILENAME,
    );
    if (patched === jsContents) {
      throw new Error(
        `Expected to patch wasm basename in ${jsPath} but no changes were made`,
      );
    }

    if (patched.includes(oldBasename)) {
      throw new Error(
        `Expected ${jsPath} to no longer reference ${oldBasename} after patching`,
      );
    }
    if (!patched.includes(WASM_BINARY_FILENAME)) {
      throw new Error(
        `Expected ${jsPath} to reference ${WASM_BINARY_FILENAME} after patching`,
      );
    }

    fs.writeFileSync(jsPath, patched);
  };

  patchWasmBasename(outputWebJsPath, webWasmBasename);
  patchWasmBasename(outputNodeJsPath, nodeWasmBasename);
}

fs.rmSync(outputWebWasmPath);
fs.rmSync(outputNodeWasmPath);

const generatedHeader = `// GENERATED FILE - DO NOT EDIT.\n// Regenerate via: node scripts/build-backend-wasm.mjs\n\n`;

function ensureGeneratedHeader(jsPath) {
  const jsContents = fs.readFileSync(jsPath, "utf8");
  if (!jsContents.startsWith(generatedHeader)) {
    fs.writeFileSync(jsPath, `${generatedHeader}${jsContents}`);
  }
}

function rewriteWasmFilename(jsPath, emittedWasmBasename) {
  const jsContents = fs.readFileSync(jsPath, "utf8");
  const next = jsContents.replaceAll(emittedWasmBasename, WASM_BINARY_FILENAME);
  if (next !== jsContents) {
    fs.writeFileSync(jsPath, next);
  }
}

// Emscripten still emits Node-only glue that assumes CommonJS globals
// (`__dirname`, `require`). Inject them so the generated output works as ESM.
const nodeEsmPreambleSentinel = "// tspice-backend-wasm:node-esm-preamble";
const nodeEsmPreamble = [
  nodeEsmPreambleSentinel,
  'import { createRequire } from "node:module";',
  'import { dirname } from "node:path";',
  'import { fileURLToPath } from "node:url";',
  "",
  "const require = createRequire(import.meta.url);",
  "const __dirname = dirname(fileURLToPath(import.meta.url));",
  "",
].join("\n");

function ensureNodeEsmPreamble(jsPath) {
  const jsContents = fs.readFileSync(jsPath, "utf8");
  if (!jsContents.startsWith(generatedHeader)) {
    throw new Error(`Expected ${jsPath} to start with generated header`);
  }
  if (jsContents.includes(nodeEsmPreambleSentinel)) {
    return;
  }
  // Some Emscripten builds already include a createRequire() preamble; avoid duplicating it.
  if (jsContents.includes("createRequire(import.meta.url)")) {
    return;
  }
  fs.writeFileSync(
    jsPath,
    `${generatedHeader}${nodeEsmPreamble}${jsContents.slice(generatedHeader.length)}`,
  );
}

function guardNodeProcessListeners(jsPath) {
  const jsContents = fs.readFileSync(jsPath, "utf8");

  // Emscripten's Node glue installs global `process.on(...)` handlers inside the
  // module factory. If the factory is called repeatedly (common in test suites),
  // listeners accumulate and Node emits MaxListenersExceededWarning.
  //
  // Patch the generated output to install the handlers only once per process.
  const oldSnippet =
    'process["on"]("uncaughtException",function(ex){if(!(ex instanceof ExitStatus)){throw ex}});' +
    'process["on"]("unhandledRejection",function(reason){throw reason});';

  if (!jsContents.includes(oldSnippet)) {
    return;
  }

  const newSnippet =
    "if(!globalThis.__tspice_backend_wasm_node_listeners_installed){" +
    "globalThis.__tspice_backend_wasm_node_listeners_installed=true;" +
    'process["on"]("uncaughtException",function(ex){' +
    'if(!(ex&&typeof ex==="object"&&ex.name==="ExitStatus"&&typeof ex.status==="number")){throw ex}' +
    "});" +
    'process["on"]("unhandledRejection",function(reason){throw reason});' +
    "}";

  fs.writeFileSync(jsPath, jsContents.replace(oldSnippet, newSnippet));
}

for (const jsPath of [outputWebJsPath, outputNodeJsPath]) {
  ensureGeneratedHeader(jsPath);
}

rewriteWasmFilename(outputWebJsPath, path.basename(outputWebWasmPath));
rewriteWasmFilename(outputNodeJsPath, path.basename(outputNodeWasmPath));

ensureNodeEsmPreamble(outputNodeJsPath);

// Avoid accumulating global process listeners across repeated module instantiation.
guardNodeProcessListeners(outputNodeJsPath);

console.log(`Wrote ${outputWebJsPath}`);
console.log(`Wrote ${outputNodeJsPath}`);
