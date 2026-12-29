/**
 * Hook PreToolUse : refuse les commandes qui touchent la prod ou qui sautent
 * une validation humaine. Code 2 = commande bloquée, le message va à l'agent.
 *
 * C'est un garde-fou contre l'erreur, pas une sécurité : un filtre de texte se
 * contourne. Les vraies barrières sont la protection de `main` sur GitHub et
 * l'absence d'URL de prod sur le poste (voir docs/harnais.md).
 */

import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

/** Ce qui peut précéder la commande : `VAR=x`, `npx`, `npm exec --`… */
const PREFIX = String.raw`^\s*(?:\w+=\S*\s+)*(?:npx(?:\.cmd)?\s+(?:-\S+\s+)*|npm(?:\.cmd)?\s+exec\s+(?:--\s+)?)?`;
const command = (rest) => new RegExp(PREFIX + rest, "i");

const RULES = [
  [
    command(String.raw`prisma(?:@\S+)?\s+.*?(?:migrate\s+(?:deploy|reset)|db\s+push)\b`),
    "Seul le déploiement Vercel applique les migrations. Pour en créer une : `npx prisma migrate dev --name <nom>` sur une base de dev.",
  ],
  [
    command(String.raw`npm(?:\.cmd)?\s+run\s+(?:\S+\s+)*build:vercel\b`),
    "`build:vercel` migre la base. Pour vérifier un build : `npm run build -w <app>`.",
  ],
  [command(String.raw`gh\s+pr\s+merge\b`), "Le merge est la validation humaine : donne le lien de la PR et arrête-toi."],
  [command(String.raw`vercel(?:@\S+)?(?:\s|$)`), "Le déploiement part du merge sur `main`, jamais du poste."],
  [command(String.raw`git\s+(?:-C\s+\S+\s+|-\S+\s+)*push\b.*[\s:/]main(?:\s|$)`), "Pas de push sur `main` : passe par une branche et une PR."],
];

const PUSH = command(String.raw`git\s+(?:-C\s+\S+\s+|-\S+\s+)*push\b`);

const { tool_input, cwd } = JSON.parse(readFileSync(0, "utf8"));

function currentBranch() {
  try {
    return execSync("git branch --show-current", { cwd, encoding: "utf8", stdio: "pipe" }).trim();
  } catch {
    return "";
  }
}

// Chaque commande d'une suite `a && b ; c | d` est examinée séparément, depuis
// son début : `grep "prisma migrate deploy"` reste permis.
for (const part of (tool_input?.command ?? "").split(/&&|\|\||[;|\n]/)) {
  const rule = RULES.find(([pattern]) => pattern.test(part));
  const reason =
    rule?.[1] ??
    (PUSH.test(part) && currentBranch() === "main" ? "Tu es sur `main` : crée une branche avant de pousser." : null);
  if (reason) {
    console.error(`Commande refusée par le harnais : ${part.trim()}\n${reason}`);
    process.exit(2);
  }
}
