import { spiceClients } from "@rybosome/tspice";

/** Load the browser-compatible WASM backend and read its toolkit version without kernels. */
export async function browserToolkitVersionQuickstart() {
  const { spice, dispose } = await spiceClients.toAsync({ backend: "wasm" });

  try {
    return await spice.kit.toolkitVersion();
  } finally {
    await dispose();
  }
}
