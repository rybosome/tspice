import { availableParallelism } from "node:os";

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Native CSPICE state is process-wide. Run files in separate forks and
    // keep cases within each file sequential.
    pool: "forks",
    isolate: true,
    minWorkers: 1,
    maxWorkers: Math.min(3, availableParallelism()),
  },
});
