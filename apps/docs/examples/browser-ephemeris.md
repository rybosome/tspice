# Browser ephemeris (WASM + Web Worker)

This recipe shows a browser-first setup that:

- runs the **WASM backend** inside a **Web Worker** (`spiceClients…toWebWorker()`),
- fetches kernel bytes over HTTP,
- computes a concrete ephemeris result via `kit.getState()`.

If you want a full reference implementation, see the Orrery app:

- `https://github.com/rybosome/orrery/blob/main/src/spice/createSpiceClient.ts`

If client creation or kernel loading fails while following this recipe, see [/guide/troubleshooting](/guide/troubleshooting).

## Kernels required (and why)

For this Earth–Moon example, use the leap-seconds and ephemeris kernels listed below. The planetary constants kernel also supports later calculations in body-fixed frames.

- **LSK** (`naif0012.tls`): leap seconds; required for `kit.utcToEt()` / `kit.etToUtc()`.
- **SPK** (`de432s.bsp` or similar): ephemerides; required for `kit.getState()` / `raw.spkezr()`.
- **PCK** (`pck00011.tpc`): body radii + orientation models; required once you start working in
  body-fixed frames (and used by many geometry/lighting routines).

Download these kernels from NAIF and serve them as static assets. Use
`kernels.naif({ ... })` or `kernels.custom(...)` to point the client at your host.
For a quick test, the same three IDs are available from the
[curated catalog](/guide/kernels#kernels-tspice-curated-community-mirror).

## Create a worker-backed client (recommended)

Put the kernel files at:

- `public/kernels/naif/lsk/naif0012.tls`
- `public/kernels/naif/pck/pck00011.tpc`
- `public/kernels/naif/spk/planets/de432s.bsp`

Then you can load them with `kernels.naif` + `spiceClients.withKernels(packOrPacks)`:

```ts
import { kernels, spiceClients } from '@rybosome/tspice'

const pack = kernels
  .naif({
    origin: 'kernels/naif/',
    // Important for apps deployed under a subpath (GitHub Pages, etc).
    baseUrl: import.meta.env.BASE_URL,
    pathBase: 'naif/',
  })
  .pick(
    'lsk/naif0012.tls',
    'pck/pck00011.tpc',
    'spk/planets/de432s.bsp',
  )

const { spice, dispose } = await spiceClients
  .caching({
    maxEntries: 10_000,
    ttlMs: null,
  })
  .withKernels(pack)
  .toWebWorker()

try {
  // …use `spice` (see below)…
} finally {
  await dispose()
}
```

### Alternative (no worker)

If you don’t want a worker, you can run WASM in-process:

```ts
import { spiceClients } from '@rybosome/tspice'

const { spice, dispose } = await spiceClients.toAsync({ backend: 'wasm' })

try {
  // …use `spice`…
} finally {
  await dispose()
}
```

## Explicit kernel loading as bytes (`{ path, bytes }`)

Whether you’re using a worker-backed client or an in-process WASM client, the browser-side kernel
loading primitive is:

```ts
await spice.kit.loadKernel({ path, bytes })
```

Here’s the explicit fetch + load flow (equivalent to what `withKernels(packOrPacks)` does internally):

> Note on root-relative URLs (`"/..."`): `/...` kernel URLs **ignore** `pack.baseUrl`
> (so `/kernels/a.tls` stays `/kernels/a.tls`).
> This can surprise subpath deployments (`/myapp/`), where you likely want **relative** kernel URLs
> (`kernels/...`) so `pack.baseUrl` can be applied.

```ts
import { kernels } from '@rybosome/tspice'

const pack = kernels
  .naif({
    // Root kernel URLs at your app base to make them fetchable without
    // additional resolution logic.
    origin: `${import.meta.env.BASE_URL}kernels/naif/`,
    pathBase: 'naif/',
  })
  .pick(
    'lsk/naif0012.tls',
    'pck/pck00011.tpc',
    'spk/planets/de432s.bsp',
  )

for (const kernel of pack.kernels) {
  const res = await fetch(kernel.url)
  if (!res.ok) {
    throw new Error(`Failed to fetch kernel: ${kernel.url} (${res.status} ${res.statusText})`)
  }

  const bytes = new Uint8Array(await res.arrayBuffer())
  await spice.kit.loadKernel({ path: kernel.path, bytes })
}
```

## Find the Moon’s position and velocity relative to Earth

```ts
const at = await spice.kit.utcToEt('2024-01-01T00:00:00Z')

const state = await spice.kit.getState({
  target: 'MOON',
  observer: 'EARTH',
  at,
  frame: 'J2000',
  aberration: 'NONE',
})

console.log({
  positionKm: state.position,
  velocityKmPerSec: state.velocity,
  lightTimeSec: state.lightTime,
})
```

## Interpreting the result

At this time, the magnitude of `state.position` is about 404,668 km.

- **Frame:** `J2000` is the canonical inertial frame.
- **Units:** `position` is **km** and `velocity` is **km/s** (this matches CSPICE `spkezr`).
- **Time:** the `at` argument and the returned `state.et` are **ET seconds past J2000**.
  Use `kit.utcToEt()` and `kit.etToUtc()` to convert to/from UTC.
