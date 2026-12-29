/**
 * Hook Stop : l'agent ne peut pas dire « c'est fini » avec du code cassé.
 * Si du code non commité a changé, lance `npm run check` ; en cas d'échec,
 * code 2, et l'agent repart au travail avec les erreurs sous les yeux.
 *
 * Une seule relance : au second arrêt, `stop_hook_active` est vrai et on
 * laisse passer, pour ne pas boucler sur une erreur qu'il ne sait pas corriger.
 * La CI reste derrière.
 */

import { exec, execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0);

const cwd = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;
if (!existsSync(join(cwd, "node_modules"))) process.exit(0);

const changed = execSync("git status --porcelain --untracked-files=all", { cwd, encoding: "utf8" })
  .split("\n")
  .some((line) => /\.(?:[mc]?[jt]sx?|prisma|json)"?$/.test(line));
if (!changed) process.exit(0);

exec("npm run check", { cwd, maxBuffer: 32 * 1024 * 1024 }, (error, stdout, stderr) => {
  if (!error) process.exit(0);
  console.error(
    "`npm run check` échoue. Corrige la cause, sans affaiblir les tests ni le lint. " +
      "Si tu n'y arrives pas, dis clairement ce qui reste cassé.\n\n" +
      (stdout + stderr).slice(-6000),
  );
  process.exitCode = 2;
});
