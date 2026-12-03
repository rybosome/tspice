import { execFileSync, spawnSync } from "node:child_process";

import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, it, vi } from "vitest";

import { spiceClients } from "@rybosome/tspice";

import type { CaseExecutionResult, ParityCase } from "../../src/case-types.js";
import { getParityPartition } from "./partitions.js";
import { assertCaseParity } from "../../src/parity-assert.js";
import { runCaseInSidecar } from "../../src/run-sidecar.js";
import { runCaseInTspice } from "../../src/run-tspice.js";
import { nodeBackendAvailable } from "../_helpers/nodeBackendAvailable.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const fixturesRoot = path.resolve(__dirname, "..", "..", "fixtures");

// CI runners can take longer to spawn Python sidecar calls for parity checks.
vi.setConfig({ testTimeout: 20_000, hookTimeout: 30_000 });

async function assertParityForBackend(
  parityCase: ParityCase,
  backend: "wasm" | "node",
): Promise<void> {
  if (
    backend === "node" &&
    parityCase.workflow.some((step) => step.op === "file-io.putcml")
  ) {
    execFileSync(
      process.execPath,
      [
        path.join(__dirname, "../_helpers/run-isolated-command-case.mjs"),
        fixturesRoot,
      ],
      {
        input: JSON.stringify(parityCase),
        timeout: 18_000,
      },
    );
    return;
  }
  const sidecarResult = await runCaseInSidecar(parityCase, fixturesRoot);

  // TRCOFF is irreversible and native clients share error policy across
  // workers. Run each policy workflow in a fresh process, including getters
  // whose initial-state observations must be independent of test order.
  if (
    parityCase.workflow.some((step) =>
      ["error.erract", "error.errdev", "error.errprt", "error.trcoff"].includes(
        step.op,
      ),
    )
  ) {
    const child = spawnSync(
      process.execPath,
      [path.join(__dirname, "../_helpers/error-policy-case.mjs")],
      {
        input: JSON.stringify({ parityCase, backend, fixturesRoot }),
        encoding: "utf8",
        timeout: 15000,
      },
    );
    if (child.error) throw child.error;
    if (child.status !== 0)
      throw new Error("Error policy child exited: " + child.stderr);
    const actual: CaseExecutionResult = JSON.parse(child.stdout);
    assertCaseParity(parityCase, sidecarResult, actual);
    return;
  }
  const setup = await spiceClients.toSync({ backend });
  try {
    const tspiceResult = runCaseInTspice(setup.spice, parityCase, fixturesRoot);

    assertCaseParity(parityCase, sidecarResult, tspiceResult);
  } finally {
    await setup.dispose();
  }
}

export function registerParityPartition(partition: number): void {
  describe("py-parity-checking", () => {
    const itNode = it.runIf(nodeBackendAvailable);

    for (const parityCase of getParityPartition(partition)) {
      it(parityCase.caseId, async () => {
        await assertParityForBackend(parityCase, "wasm");
      });

      itNode(`${parityCase.caseId} [node]`, async () => {
        await assertParityForBackend(parityCase, "node");
      });
    }
  });
}
