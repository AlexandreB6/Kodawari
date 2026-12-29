/**
 * `npm run check` : la vérification à passer avant chaque commit. Typecheck
 * des apps, lint et tests unitaires, en parallèle, sans base ni réseau.
 *
 * Seules les sorties en échec sont affichées : c'est ce que lit l'agent, un
 * mur de lignes vertes lui coûterait du contexte pour rien.
 */

import { exec } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("..", import.meta.url));

const tasks = [
  ...readdirSync(new URL("../apps", import.meta.url)).map((app) => [
    `typecheck ${app}`,
    `npm run typecheck -w ${app}`,
  ]),
  // --quiet : les warnings restent visibles avec `npm run lint`.
  ["lint", "npm run lint -- --quiet"],
  ["tests", "npm test"],
];

const results = await Promise.all(
  tasks.map(
    ([name, command]) =>
      new Promise((resolve) => {
        exec(command, { cwd, maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) =>
          resolve({ name, ok: !error, output: stdout + stderr }),
        );
      }),
  ),
);

for (const { name, ok, output } of results) {
  console.log(`${ok ? "OK    " : "ÉCHEC "} ${name}`);
  if (!ok) console.log(output);
}

process.exit(results.every((r) => r.ok) ? 0 : 1);
