import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{ts,tsx}", "scripts/init/**/*.mjs"],
      exclude: [
        "**/*.test.{ts,tsx,mjs}",
        // Rendered by next/og and next/font during `pnpm build`, which is what checks them.
        "src/app/{icon,apple-icon,opengraph-image}.tsx",
        "src/app/fonts.ts",
        "src/seo/social-image.tsx",
      ],
      // `scripts/init-tool.mjs` is covered by its own test, which runs it as a child process that V8 coverage
      // does not follow. Thresholds are the values measured without the demo, rounded down: deleting it keeps CI
      // green, and a regression in the template code still fails.
      thresholds: { statements: 93, branches: 77, functions: 93, lines: 94 },
    },
  },
});
