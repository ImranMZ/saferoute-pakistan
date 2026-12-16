import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["apps/web/src/**/*.{test,spec}.?(c|m)[jt]s?(x)"],
    exclude: ["apps/web/e2e/**", "node_modules/**", ".next/**", "dist/**"],
  },
});
