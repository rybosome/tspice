# Getting started

`tspice` is an ESM-only TypeScript wrapper around the NAIF SPICE toolkit.

This guide uses the canonical `spiceClients` builder API.

## Install

```bash
pnpm add @rybosome/tspice
# or: npm i @rybosome/tspice
```

> `@rybosome/tspice` is **ESM-only**. In CommonJS, use `await import("@rybosome/tspice")`.

## Backend and platform matrix

The 0.1.0 native packages cover four Node.js platforms.

| Runtime and platform         | Backend              | Validation                                                                |
| ---------------------------- | -------------------- | ------------------------------------------------------------------------- |
| Node.js on Linux x64 glibc   | Native addon, WASM   | Live SpiceyPy parity on Node 20 and 22. Packed native install on Node 22. |
| Node.js on Linux arm64 glibc | Native addon, WASM   | Live SpiceyPy parity on Node 20 and 22. Packed native install on Node 22. |
| Node.js on macOS arm64       | Native addon, WASM   | Live SpiceyPy parity on Node 20 and 22. Packed native install on Node 22. |
| Node.js on macOS x64         | Native addon, WASM   | Packed native install on Node 22.                                         |
| Browser with WebAssembly     | WASM and Web Workers | Chromium worker integration exercised by the Step 8 browser probe.        |

The Linux arm64 native baseline is Ubuntu 22.04 with glibc 2.35 and its
system C++ runtime. Use WASM on platforms without a compatible native
package. The browser guide explains how to [serve the WASM asset and use a
worker](/guide/browser).
See the [CI workflow](https://github.com/rybosome/tspice/blob/main/.github/workflows/ci.yml)
for the automated matrix and the [Step 8 integration PR](https://github.com/rybosome/tspice/pull/791)
for the browser probe.

## Quickstart (portable WASM)

This example uses a hosted leap-seconds kernel to convert UTC to ephemeris time in Node.js or a browser.

```ts
import { kernels, spiceClients } from "@rybosome/tspice";

const pack = kernels.tspice().pick("lsk/naif0012.tls");
const { spice, dispose } = await spiceClients
  .withKernels(pack)
  .toAsync({ backend: "wasm" });

try {
  console.log(await spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC"));
} finally {
  await dispose();
}
```

To compute a position and velocity, try the [browser ephemeris example](/examples/browser-ephemeris).

### Kernel hosting note

The curated catalog is suitable for examples. Use files from a host you control in production.

`kernels.naif()` defaults to NAIF-hosted `generic_kernels`, and `kernels.naif({ origin?, baseUrl?, pathBase? })` can build packs with **relative** URLs like `kernels/naif/lsk/naif0012.tls`.

That means:

- in browsers, you typically serve the kernel files as static assets (often from `/kernels/naif/...` relative to your app base)
- in Node, `fetch()` requires absolute URLs, so you must pass an **absolute** `baseUrl` (or use an absolute `origin`)
- kernel URLs are just URLs; you can host them wherever you want

See [/guide/kernels](/guide/kernels) for details (including `baseUrl` and custom hosting).

## Next

- [Creating clients](/guide/creating-clients)
- [Browser (WASM + Web Worker)](/guide/browser)
- [Node (native backend)](/guide/node)
- [Troubleshooting common setup/runtime errors](/guide/troubleshooting)
