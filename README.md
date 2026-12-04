# tspice

[![CI](https://github.com/rybosome/tspice/actions/workflows/ci.yml/badge.svg)](https://github.com/rybosome/tspice/actions/workflows/ci.yml) [![npm version](https://img.shields.io/npm/v/%40rybosome%2Ftspice)](https://www.npmjs.com/package/@rybosome/tspice) [![License](https://img.shields.io/github/license/rybosome/tspice)](LICENSE)

`tspice` brings [CSPICE](https://naif.jpl.nasa.gov/pub/naif/toolkit_docs/C/req/cspice.html), the C implementation of NASA/JPL’s [SPICE toolkit](https://naif.jpl.nasa.gov/naif/spiceconcept.html), to **TypeScript** in **Node.js** and the **browser**.

SPICE reads data files called [_kernels_](https://naif.jpl.nasa.gov/naif/data.html). They describe things like where planets and spacecraft are over time, how instruments are pointed, and when leap seconds were added. `tspice` can load these kernels to calculate where planets and spacecraft are, how they’re oriented, and when events like eclipses occur.

![Earth partly in shadow in the Orrery solar system demo](docs/images/orrery-earth-lighting.png)

_Orrery uses `tspice` to calculate the geometry for this view of Earth._ [Live demo](https://orrery.ryboso.me/) · [Demo source](https://github.com/rybosome/orrery)

## Quickstart

How far was Earth from the Sun at noon UTC on January 1, 2000? The same code runs in Node.js and in a browser app using the precompiled WebAssembly (WASM) backend.

```sh
npm install @rybosome/tspice
# or: pnpm add @rybosome/tspice
```

The package is ESM-only. With Node.js 20 or newer, save the example as `earth-sun.mjs` and run `node earth-sun.mjs`.

```ts
import { kernels, spiceClients } from "@rybosome/tspice";

const pack = kernels.tspice().pick(
  "lsk/naif0012.tls", // Leap seconds for time conversion
  "spk/planets/de432s.bsp", // Positions of solar system bodies over time
);

const { spice, dispose } = await spiceClients
  .withKernels(pack)
  .toAsync({ backend: "wasm" });

try {
  // Ephemeris time is SPICE's time coordinate, in seconds past J2000.
  const at = await spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC");
  const earth = await spice.kit.getState({ target: "EARTH", observer: "SUN", at });
  const distanceKm = Math.round(Math.hypot(...earth.position));
  console.log(`${distanceKm} km`); // 147103726 km
} finally {
  await dispose();
}
```

`getState()` defaults to the J2000 reference frame and returns the geometric state with no aberration correction. Its position is in kilometers and its velocity is in kilometers per second.

The `kernels.tspice()` catalog points to demo kernels served by Orrery, the visualization above. In production, serve kernels from your app or a host you control. If the kernel host is on a different origin from your app, configure it to allow cross-origin requests (CORS). See the [kernel loading and hosting guide](https://rybosome.github.io/tspice/guide/kernels).

## From TypeScript helpers to CSPICE routines

```ts
// Run inside the quickstart's try block, with both kernels loaded.
const utc = "2000 JAN 01 12:00:00 UTC";
const target = "EARTH";
const observer = "SUN";

// kit: named inputs and a state with query metadata.
const kitEt = await spice.kit.utcToEt(utc);
const kitState = await spice.kit.getState({ target, observer, at: kitEt });
console.log("kit", kitState);

// raw: explicit CSPICE arguments and a six-component state.
const rawEt = await spice.raw.str2et(utc);
const frame = "J2000";
const aberration = "NONE";
const { state: [x, y, z, vx, vy, vz], lt } = await spice.raw.spkezr(
  target,
  rawEt,
  frame,
  aberration,
  observer,
);

console.log("raw", {
  target,
  observer,
  et: rawEt,
  frame,
  aberration,
  position: [x, y, z], // km
  velocity: [vx, vy, vz], // km/s
  lightTime: lt, // seconds
});
```

## Coverage

The raw API exposes **648 of the 651 routines in NAIF’s CSPICE index** on both the native Node.js and WebAssembly backends. The three exclusions handle Fortran-unit or interactive console I/O. See the [CSPICE function inventory](docs/cspice-function-inventory.md).

In CI, we run **4,885 test scenarios** on both backends and compare their results and error behavior with SpiceyPy, a Python wrapper for CSPICE. See the [parity test suite](packages/py-parity-checking/README.md).

## Where tspice fits

- **CSPICE** is the C implementation of SPICE from NASA’s Navigation and Ancillary Information Facility (NAIF). It powers `tspice`’s native and WebAssembly backends. [NAIF C Toolkit](https://naif.jpl.nasa.gov/naif/toolkit_C.html)
- **SpiceyPy** provides Python bindings to CSPICE for scripts, notebooks, and analysis workflows. [SpiceyPy documentation](https://spiceypy.readthedocs.io/en/main/)
- **ANISE** implements space-geometry calculations independently in Rust and provides Python bindings. [ANISE project](https://github.com/nyx-space/anise)

`tspice` is for projects that want that geometry in a TypeScript or JavaScript application, from Node.js data processing to browser visualizations like Orrery.

## Choosing a runtime

- **Browser.** The quickstart runs SPICE on the calling thread. Use `.toWebWorker()` in place of `.toAsync({ backend: "wasm" })` to keep expensive calls off the UI thread. Serve the `.wasm` asset with your app and pass its absolute URL as `wasmUrl` if your bundler can’t resolve it automatically. See the [browser and Web Worker guide](https://rybosome.github.io/tspice/guide/browser).
- **Node.js.** Use `.toSync({ backend: "node" })` for synchronous SPICE calls after async setup. The native backend can load kernels directly from disk with `spice.kit.loadKernel(path)`. See the [Node.js guide](https://rybosome.github.io/tspice/guide/node).

Prebuilt native addons target macOS and glibc Linux on arm64 and x64. Use WASM on platforms without a compatible addon. See the [platform matrix](https://rybosome.github.io/tspice/guide/getting-started#backend-and-platform-matrix).

**Kernel state.** Loading a kernel changes the data available to later calls. Native clients in the same Node.js process share those loaded kernels. Use separate processes to isolate native workloads. Each WASM instance has its own kernel state.

## Next steps

- [Read the documentation](https://rybosome.github.io/tspice/)
- [Build a browser ephemeris with a Web Worker](https://rybosome.github.io/tspice/examples/browser-ephemeris)
- [Upgrade from 0.0.8 to 0.1.0](https://rybosome.github.io/tspice/guide/upgrading)
- [Explore the architecture](https://rybosome.github.io/tspice/architecture/) or [contribute to tspice](CONTRIBUTING.md)

## License

`tspice` is [MIT licensed](LICENSE). Its backend packages include components derived from NAIF’s CSPICE toolkit, subject to NAIF’s rules. See the [CSPICE disclosure](docs/cspice-naif-disclosure.md) and [third-party notices](THIRD_PARTY_NOTICES.md).
