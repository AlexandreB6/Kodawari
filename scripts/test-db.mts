/**
 * Prépare les bases de test pour `test:int` et `test:e2e`.
 *
 * Les URLs viennent uniquement de TEST_DATABASE_URL et TEST_AUTH_DATABASE_URL,
 * jamais de DATABASE_URL : un `.env` de prod ne peut pas servir par accident.
 * En local, elles se rangent dans `.env.test.local` (voir l'exemple à la racine).
 */

import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TCG_DIR = fileURLToPath(new URL("../apps/tcg", import.meta.url));
const ENV_FILE = fileURLToPath(new URL("../.env.test.local", import.meta.url));

// Une variable déjà présente dans l'environnement (CI) garde la priorité.
if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);

/** Variables d'environnement de l'app, branchées sur les bases de test. */
export function testDbEnv() {
  const app = process.env.TEST_DATABASE_URL;
  const auth = process.env.TEST_AUTH_DATABASE_URL;
  if (!app || !auth) {
    throw new Error(
      "TEST_DATABASE_URL et TEST_AUTH_DATABASE_URL sont requis : deux bases Postgres jetables, jamais la prod (voir .env.test.local.example).",
    );
  }
  return {
    DATABASE_URL: app,
    DIRECT_URL: app,
    AUTH_DATABASE_URL: auth,
    AUTH_DIRECT_URL: auth,
    // Valeurs factices, propres aux tests.
    BETTER_AUTH_SECRET: "secret-de-test-sans-valeur-0123456789",
    CRON_SECRET: "cron-de-test",
  };
}

/** Exécuté par Vitest avant les tests, et par Playwright avant le serveur. */
export default function setup() {
  const env = testDbEnv();
  // Les workers de Vitest héritent de ces variables.
  Object.assign(process.env, env);
  for (const args of ["", " --schema ../../packages/auth/prisma/schema.prisma"]) {
    execSync(`npx prisma migrate deploy${args}`, { cwd: TCG_DIR, stdio: "pipe" });
  }
}

if (process.argv.includes("--migrate")) setup();
