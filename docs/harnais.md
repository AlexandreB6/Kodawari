# Le harnais

Un harnais, c'est tout ce qui entoure le modèle : les étapes, les fichiers
qu'elles se passent, les vérifications et les garde-fous. Le modèle propose, le
harnais lui dit si c'est juste.

## Utilisation

| Commande | Résultat | Toi |
|---|---|---|
| `/besoin <idée>` | `docs/features/<slug>/spec.md` | **Tu valides les critères** |
| `/plan-tech <slug>` | `docs/features/<slug>/plan.md` | **Tu valides l'approche** |
| `/construire <slug>` | code, tests, un commit par tâche | rien |
| `/livrer <slug>` | relecture indépendante, PR, CI verte | **Tu regardes la preview et tu merges** |

Une session neuve par étape (`/clear`) : la mémoire est dans les fichiers, pas
dans la conversation. Tu peux donc relire, corriger à la main ou reprendre
demain.

Pour un petit correctif, demande-le directement puis lance `/livrer` : écrire
une spec prendrait plus de temps que le corriger.

## Chaque pièce et l'échec qu'elle évite

| Pièce | Échec évité | À retirer quand |
|---|---|---|
| `spec.md`, critères testables | Coder très bien la mauvaise chose | jamais : c'est ton travail |
| `plan.md` | Découvrir une mauvaise archi une fois le code écrit | tu valides 5 plans de suite sans rien changer |
| `npm run check` | « Ça devrait marcher » | jamais |
| Tests d'intégration | Fuite de données entre utilisateurs, invité qui perd sa collection | jamais |
| Hook `verif-fin` | L'agent s'arrête sur du code cassé | la CI suffit à l'attraper |
| Hook `garde` | Migration ou déploiement lancé par erreur | jamais |
| Agent `relecteur` | L'agent qui a codé se note trop bien | il ne trouve plus rien d'utile sur 10 PR |
| CI | « Chez moi ça marche », migration oubliée | jamais |

## Ce qui protège vraiment la prod

Le hook `garde` et les permissions refusées évitent une erreur, pas un
contournement : ils lisent du texte. Les vraies barrières :

1. `npm run build` ne migre rien.
2. `main` est protégée sur GitHub : PR obligatoire et CI verte.
3. Aucune URL de prod dans les `.env` du poste.
4. Les previews Vercel ont leur propre base.

Les points 2 à 4 se règlent dans GitHub, Vercel et Neon. Le code ne peut pas les
garantir.

## Tests avec base

Copier `.env.test.local.example` en `.env.test.local` et y mettre deux bases
Postgres vides et jetables. Playwright a besoin de Chromium, une fois :
`npx playwright install chromium`.

## Faire évoluer

Quand l'agent se trompe, cherche la cause dans cet ordre :

1. Une vérification automatique aurait-elle pu l'attraper ? Ajoute un test.
2. Lui manquait-il une info absente du code ? Une ligne dans `CLAUDE.md`.
3. Le problème revient-il à chaque fois à la même étape ? Corrige la skill.

Pas d'ajout « au cas où » : chaque instruction en plus dilue les autres.
