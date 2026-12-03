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

| Runtime and platform       | Backend              | Validation                                                                |
| -------------------------- | -------------------- | ------------------------------------------------------------------------- |
| Node.js on Linux x64 glibc | Native addon, WASM   | Live SpiceyPy parity on Node 20 and 22. Packed native install on Node 22. |
| Node.js on macOS arm64     | Native addon, WASM   | Live SpiceyPy parity on Node 20 and 22. Packed native install on Node 22. |
| Node.js on macOS x64       | Native addon, WASM   | Packed native install on Node 22.                                         |
| Browser with WebAssembly   | WASM and Web Workers | Chromium worker integration exercised by the Step 8 browser probe.        |

Prebuilt native packages target the three Node.js platforms in the table.
On other platforms, including Linux arm64, use the WASM backend. The browser
guide explains how to [serve the WASM asset and use a worker](/guide/browser).
See the [CI workflow](https://github.com/rybosome/tspice/blob/main/.github/workflows/ci.yml)
for the automated matrix and the [Step 8 integration PR](https://github.com/rybosome/tspice/pull/791)
for the browser probe.

## Quickstart (portable WASM)

This example loads CSPICE in Node.js or a browser and prints the toolkit version. The call works without kernels.

```ts
import { spiceClients } from "@rybosome/tspice";

const { spice, dispose } = await spiceClients.toAsync({ backend: "wasm" });

try {
  console.log(await spice.kit.toolkitVersion());
} finally {
  await dispose();
}
```

For a calculation that uses kernels, try the [browser ephemeris example](/examples/browser-ephemeris).

### Kernel hosting note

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
