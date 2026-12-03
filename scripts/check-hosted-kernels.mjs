import assert from "node:assert/strict";

import { kernels, spiceClients } from "../packages/tspice/dist/index.js";

const signatures = new Map([
  ["lsk/naif0012.tls", "KPL/LSK"],
  ["pck/pck00011.tpc", "KPL/PCK"],
  ["spk/planets/de432s.bsp", "DAF/SPK"],
]);
const pack = kernels.tspice().pick([...signatures.keys()]);
const origin = "https://example.org";
const expectedByUrl = new Map(
  pack.kernels.map(({ url, path }) => [
    url,
    signatures.get(path.replace(/^naif\//, "")),
  ]),
);
const checkedUrls = new Set();

const { spice, dispose } = await spiceClients
  .withFetch(async (url) => {
    const signature = expectedByUrl.get(url);
    assert.ok(signature, `Unexpected URL in curated kernel pack: ${url}`);

    const response = await fetch(url, {
      headers: { Origin: origin },
      signal: AbortSignal.timeout(30_000),
    });
    assert.ok(response.ok, `${url} returned HTTP ${response.status}`);
    const cors = response.headers.get("access-control-allow-origin");
    assert.ok(
      cors === "*" || cors === origin,
      `${url} did not allow ${origin}`,
    );

    const bytes = await response.arrayBuffer();
    const prefix = new TextDecoder().decode(bytes.slice(0, signature.length));
    assert.equal(
      prefix,
      signature,
      `${url} did not serve a ${signature} kernel`,
    );
    checkedUrls.add(url);
    return new Response(bytes);
  })
  .withKernels(pack)
  .toSync({ backend: "wasm" });

try {
  assert.equal(checkedUrls.size, signatures.size);
  const et = spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC");
  assert.ok(
    Math.abs(et - 64.1839272847) < 1e-6,
    "Expected UTC conversion using the LSK",
  );
  const rotation = spice.raw.pxform("J2000", "IAU_EARTH", et);
  assert.equal(rotation.length, 9);
  assert.ok(
    rotation.every(Number.isFinite),
    "Expected Earth orientation from the PCK",
  );
  const state = spice.kit.getState({
    target: "EARTH",
    observer: "SUN",
    at: et,
  });
  const distance = Math.hypot(...state.position);
  assert.ok(
    distance > 1.4e8 && distance < 1.6e8,
    "Expected Earth–Sun distance from the SPK",
  );
  console.log("Curated kernels passed CORS, signature, and WASM smoke checks.");
} finally {
  await dispose();
}
