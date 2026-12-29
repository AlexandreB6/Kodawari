import { defineConfig, devices } from "@playwright/test";
import { testDbEnv } from "./scripts/test-db.mts";

/** Port dédié : ne pas tester par erreur un `next dev` déjà lancé. */
const PORT = 3103;
const baseURL = `http://localhost:${PORT}`;

/**
 * Parcours de bout en bout, dans un vrai navigateur, sur le build de prod de
 * l'app TCG et des bases jetables. `npm run test:e2e` à la racine.
 */
export default defineConfig({
  testDir: "./apps/tcg/e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    locale: "fr-FR",
    // Le service worker masquerait des erreurs réseau.
    serviceWorkers: "block",
    screenshot: "only-on-failure",
    trace: "on-first-retry",
  },
  webServer: {
    command: `npm run test:db && npm run build -w tcg && npm run start -w tcg -- -p ${PORT}`,
    url: `${baseURL}/login`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: { ...testDbEnv(), BETTER_AUTH_URL: baseURL },
  },
});
