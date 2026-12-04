import { kernels, spiceClients } from "@rybosome/tspice";

/**
 * Convert UTC to ephemeris time in a browser using WASM and an Orrery-hosted leap-seconds kernel.
 * In production, use a kernel host you control. For heavier UI workloads, use `toWebWorker()`.
 */
export async function browserUtcToEtQuickstart() {
  const pack = kernels.tspice().pick("lsk/naif0012.tls");
  const { spice, dispose } = await spiceClients
    .withKernels(pack)
    .toAsync({ backend: "wasm" });

  try {
    return await spice.kit.utcToEt("2000 JAN 01 12:00:00 UTC");
  } finally {
    await dispose();
  }
}
