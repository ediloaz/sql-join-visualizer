import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const frameworkModules = ["react", "react-dom", "next"];
const frameworkFreeMessage =
  "src/domain and src/lib must stay framework-free: keep React and Next.js in components and routes.";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  { rules: { "no-console": "error" } },
  {
    // Pure logic and utilities are plain TypeScript, testable and reusable without a UI framework.
    files: ["src/domain/**", "src/lib/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: frameworkModules.map((name) => ({
            name,
            message: frameworkFreeMessage,
          })),
          patterns: [
            {
              group: frameworkModules.map((name) => `${name}/*`),
              message: frameworkFreeMessage,
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "coverage/**", "next-env.d.ts"]),
]);
