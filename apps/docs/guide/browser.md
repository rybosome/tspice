# Browser (WASM + Web Worker)

In the browser, you’ll typically use the WASM backend.

For real UIs, prefer `spiceClients.toWebWorker()`; `spiceClients.toAsync({ backend: "wasm" })` is OK for demos or small, infrequent calls.

You have two main options:

- `spiceClients.toWebWorker()`: runs SPICE calls in a Web Worker (recommended)
- `spiceClients.toAsync({ backend: "wasm" })`: simplest, runs on the main thread

## Recommended: `toWebWorker()`

`toWebWorker()` returns a `SpiceWorker` client. It runs SPICE calls in the worker so expensive computations can run while the page renders.

```ts
import { kernels, spiceClients } from "@rybosome/tspice";

// Vite/VitePress (browser): resolves relative kernel URLs against your app base.
const baseUrl = import.meta.env.BASE_URL;

const pack = kernels
  .naif({
    origin: "kernels/naif/",
    baseUrl,
    pathBase: "naif/",
  })
  .pick("lsk/naif0012.tls", "pck/pck00011.tpc");

const { spice, dispose } = await spiceClients
  .withKernels(pack)
  .toWebWorker();

try {
  console.log(await spice.kit.toolkitVersion());
} finally {
  await dispose();
}
```

## WASM asset URL (`wasmUrl`)

By default, `toWebWorker()` uses an **inline blob worker**. The worker still needs to fetch the `.wasm` binary.

Most bundlers handle this automatically.

If your deployment moves the WASM asset, pass its absolute URL in `wasmUrl` so the inline worker can fetch it.

```ts
import { spiceClients } from "@rybosome/tspice";

const { spice, dispose } = await spiceClients.toWebWorker({
  wasmUrl: new URL("/assets/tspice_backend_wasm.wasm", window.location.origin),
});

try {
  console.log(await spice.kit.toolkitVersion());
} finally {
  await dispose();
}
```

If browser setup fails (worker creation/module config, wasm URL loading, kernel fetch/CORS), use [/guide/troubleshooting](/guide/troubleshooting).

## Next

- Kernel details: [/guide/kernels](/guide/kernels)
- Client builder & lifecycle: [/guide/creating-clients](/guide/creating-clients)
- Troubleshooting: [/guide/troubleshooting](/guide/troubleshooting)
