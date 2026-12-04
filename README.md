# tspice

[![CI](https://github.com/rybosome/tspice/actions/workflows/ci.yml/badge.svg)](https://github.com/rybosome/tspice/actions/workflows/ci.yml) [![npm version](https://img.shields.io/npm/v/%40rybosome%2Ftspice)](https://www.npmjs.com/package/@rybosome/tspice) [![License](https://img.shields.io/github/license/rybosome/tspice)](LICENSE)

TypeScript bindings for NASA's SPICE geometry toolkit. Load mission kernels to convert time, compute positions and velocities, and transform between reference frames. Use the native addon in Node.js or WebAssembly in Node.js, browsers, and Web Workers.

[Documentation](https://rybosome.github.io/tspice/) · [Live Orrery demo](https://orrery.ryboso.me/) · [Orrery source](https://github.com/rybosome/orrery)

![Earth illuminated in the Orrery demo](docs/images/orrery-earth-lighting.png)

## Install

```bash
npm install @rybosome/tspice
# or: pnpm add @rybosome/tspice
```

The package is ESM-only. CI tests Node.js 20 and 22. The 0.1.0 prebuilt native packages target arm64 and x64 on macOS and on glibc Linux. See the [backend and platform matrix](apps/docs/guide/getting-started.md#backend-and-platform-matrix) for details.

## Quickstart

This 0.1.0 example uses the WASM backend in Node.js or a browser and fetches a leap-seconds kernel from the curated catalog hosted by Orrery.

```ts
import { kernels, spiceClients } from "@rybosome/tspice";

const pack = kernels.tspice().pick("lsk/naif0012.tls");
const { spice, dispose } = await spiceClients
  .withKernels(pack)
  .toAsync({ backend: "wasm" });

try {
  const et = await spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC");
  console.log(et); // TDB seconds past J2000
} finally {
  await dispose();
}
```

- Use `await spiceClients.toSync({ backend: "node" })` for a native client with synchronous SPICE calls. The [Node guide](https://rybosome.github.io/tspice/guide/node) shows native kernel loading from disk.
- Use `spiceClients.toWebWorker()` to run browser computations off the main thread. See the [worker guide](https://rybosome.github.io/tspice/guide/browser) for asset setup.
- Serve production kernels from your own host, with CORS enabled for browser clients. See the [kernels guide](https://rybosome.github.io/tspice/guide/kernels) for catalogs, load order, and self-hosted URLs.

`spice.raw` exposes CSPICE-shaped methods. `spice.kit` adds helpers such as `utcToEt`, `getState`, and `frameTransform`. Loaded kernels affect later calls. Native clients in the same process share CSPICE state. For independent workloads, use separate native processes or separate WASM instances.

## Coverage

The current source implements all **649 eligible inventory entries** on Node native and WASM. These include 648 routines from the CSPICE index and the tspice alias `dlacls` for `dascls_c`. The inventory excludes `ftncls_c` (Fortran-unit I/O) and `getcml_c` and `prompt_c` (interactive I/O).

The live SpiceyPy suite registers **4,885 workflows** covering specific inputs, outputs, errors, and state changes. The native-required CI lanes execute all of them on both backends, for 9,770 comparisons per lane. Wrapper behavior can differ from a direct CSPICE call. For example, on WASM `kxtrct` uses the shared JavaScript implementation.

- **Detailed function inventory:** [`docs/cspice-function-inventory.md`](docs/cspice-function-inventory.md)
- **Backend and scenario evidence:** [generated coverage ledger](docs/coverage-ledger.md), with [machine-readable routine records](data/coverage-ledger.json). This distinguishes contract presence, backend routes, registered scenarios, and known fallbacks. GitHub Actions records live parity results.

## Compatibility

Minor releases before 1.0 may introduce breaking API changes. Patch releases preserve the public API within a minor line. See [upgrading from 0.0.8 to 0.1.0](apps/docs/guide/upgrading.md) for migration steps.

The [architecture guide](https://rybosome.github.io/tspice/architecture/) describes the shared backend contract, CSPICE shim, and native and WASM runtimes.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md), and the [CSPICE disclosure](docs/cspice-naif-disclosure.md).
