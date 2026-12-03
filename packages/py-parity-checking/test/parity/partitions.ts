import { createHash } from "node:crypto";

import type { ParityCase } from "../../src/case-types.js";
import { allCases } from "../../src/cases/index.js";

export const partitionCount = 12;

const casesByPartition = Array.from(
  { length: partitionCount },
  (): ParityCase[] => [],
);

for (const parityCase of allCases) {
  const hash = createHash("sha256").update(parityCase.caseId).digest();
  getParityPartition(hash.readUInt32BE(0) % partitionCount).push(parityCase);
}

export function getParityPartition(index: number): ParityCase[] {
  const cases = casesByPartition[index];
  if (!cases) throw new Error(`Unknown parity partition ${index + 1}`);
  return cases;
}
