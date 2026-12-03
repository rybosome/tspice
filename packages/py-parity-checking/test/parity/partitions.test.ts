import { readdirSync } from "node:fs";

import { expect, it } from "vitest";

import { allCases } from "../../src/cases/index.js";
import { getParityPartition, partitionCount } from "./partitions.js";

const partitions = Array.from({ length: partitionCount }, (_, index) =>
  getParityPartition(index),
);

it("assigns each registered case ID to exactly one nonempty partition", () => {
  const registered = allCases.map(({ caseId }) => caseId).sort();
  const assigned = partitions
    .flatMap((cases) => cases.map(({ caseId }) => caseId))
    .sort();

  expect(new Set(registered).size).toBe(registered.length);
  expect(assigned).toEqual(registered);
  expect(partitions.every((cases) => cases.length > 0)).toBe(true);
});

it("provides one Vitest entry file per partition", () => {
  const files = readdirSync(new URL("./", import.meta.url))
    .filter((file) => /^cases-\d+\.test\.ts$/.test(file))
    .sort();
  expect(files).toEqual(
    partitions.map(
      (_, index) => `cases-${String(index + 1).padStart(2, "0")}.test.ts`,
    ),
  );
});
