# Upgrading from 0.0.8 to 0.1.0

## Preload kernel packs one at a time when the list may be empty

`withKernels([])` now throws. The array overload requires a non-empty tuple.
For a dynamic array, append the packs in order:

```ts
import { spiceClients, type KernelPack } from "@rybosome/tspice";

export function withPacks(packs: readonly KernelPack[]) {
  let builder = spiceClients;
  for (const pack of packs) {
    builder = builder.withKernels(pack);
  }
  return builder;
}
```

## Use public catalog and matrix APIs

- `TSPICE_KERNEL_IDS` is no longer exported. List the kernel IDs your application
  needs and pass them to `kernels.naif().pick(...)`, or build a pack with
  [`kernels.custom(...)`](/guide/kernels#kernels-custom-modes) for your own URLs.
- `kernels.tspice()` in 0.1.0 uses the current Orrery asset URLs. Its curated
  IDs and virtual kernel paths are the same.
- The matrix validation and branding helpers are no longer exported from
  `@rybosome/tspice`. Use `spice.kit.frameTransform(...)` for a `Mat3` with
  row-major and column-major accessors, or use the typed result of
  `spice.raw.pxform(...)` for a raw row-major matrix.

## Type custom worker clients as SpiceWorker

`spiceClients.toWebWorker()` returns a `SpiceWorker`. Let TypeScript infer the
return type, or import `SpiceWorker` for explicit annotations. Its Geometry
Finder callback methods support callbacks that return promises.

See [Creating clients](/guide/creating-clients) for client setup and cleanup.
