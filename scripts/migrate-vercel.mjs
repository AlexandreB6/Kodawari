/**
 * Applique les migrations Prisma pendant un déploiement Vercel : base de
 * l'app, puis base `auth` partagée. Lancé depuis le dossier de l'app par
 * `npm run build:vercel` (voir `buildCommand` dans son vercel.json).
 *
 * C'est le SEUL endroit qui migre la prod. `npm run build` ne migre rien :
 * on peut donc le lancer en local ou en CI sans risque.
 *
 *   VERCEL_ENV=production  → migre
 *   VERCEL_ENV=preview     → migre seulement si MIGRATE_PREVIEW=1, à définir
 *                            quand les previews ont leur propre base
 *   autre ou absent        → échec, pour ne jamais sauter une migration
 *                            de prod en silence
 */

import { execSync } from "node:child_process";

const AUTH_SCHEMA = "../../packages/auth/prisma/schema.prisma";
const env = process.env.VERCEL_ENV;

if (env !== "production" && env !== "preview") {
  console.error(
    `[migrate] VERCEL_ENV vaut « ${env ?? "(absent)"} ». Ce script ne sert qu'aux déploiements Vercel.\n` +
      "[migrate] Sur Vercel : activer « Automatically expose System Environment Variables ».\n" +
      "[migrate] En local : `npm run build` (sans migration) ou `npx prisma migrate dev`.",
  );
  process.exit(1);
}

if (env === "preview" && process.env.MIGRATE_PREVIEW !== "1") {
  console.log("[migrate] Preview sans base dédiée (MIGRATE_PREVIEW ≠ 1) : aucune migration.");
  process.exit(0);
}

for (const args of ["", ` --schema ${AUTH_SCHEMA}`]) {
  // Une commande qui échoue lève une exception : le déploiement s'arrête.
  execSync(`npx prisma migrate deploy${args}`, { stdio: "inherit" });
}
