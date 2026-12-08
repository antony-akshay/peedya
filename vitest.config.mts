import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

const serverOnlyStub = fileURLToPath(
  new URL("./test/stubs/server-only.ts", import.meta.url),
);

export default defineConfig({
  resolve: {
    // Resolve the `@/*` aliases declared in tsconfig.json natively.
    tsconfigPaths: true,
    alias: {
      // Next.js aliases `server-only` to an empty module for server bundles.
      // Vitest does not, so point it at a local no-op stub instead.
      "server-only": serverOnlyStub,
    },
  },
  test: {
    environment: "node",
    include: ["test/**/*.test.ts"],
    setupFiles: ["./test/setup.ts"],
    clearMocks: true,
  },
});
