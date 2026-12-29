import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** `@/` désigne le `src` de chaque app : un projet de test par app. */
const tcgAlias = { "@": path("./apps/tcg/src") };

/**
 *   npm test          → `*.test.ts`, sans base ni réseau
 *   npm run test:int  → `*.int.test.ts`, sur un Postgres de test
 */
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "core",
          include: ["packages/core/src/**/*.test.ts"],
        },
      },
      {
        resolve: { alias: tcgAlias },
        test: {
          name: "tcg",
          include: ["apps/tcg/src/**/*.test.ts"],
          exclude: ["**/*.int.test.ts"],
        },
      },
      {
        resolve: { alias: tcgAlias },
        test: {
          name: "tcg-int",
          include: ["apps/tcg/src/**/*.int.test.ts"],
          globalSetup: ["./scripts/test-db.mts"],
        },
      },
    ],
  },
});
