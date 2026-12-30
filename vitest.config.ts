import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["packages/*/test/**/*.test.ts", "apps/*/test/**/*.test.ts", "tools/**/*.test.ts"],
    coverage: { include: ["packages/*/src/**", "apps/api/src/**", "tools/lib/**"] },
  },
});
