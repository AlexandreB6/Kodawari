---
name: construire
description: Étape 3 du harnais. Code une feature dont le plan est validé, tâche par tâche.
argument-hint: <slug>
disable-model-invocation: true
---

Feature : `docs/features/$ARGUMENTS/`

Si `plan.md` n'a pas `Statut : validé`, arrête-toi et dis-le. Travaille sur la branche `feat/$ARGUMENTS`. Lis la spec, le plan et `git log origin/main..HEAD` : une session précédente a pu commencer.

Pour chaque tâche, dans l'ordre :

1. Écris d'abord le test prévu et vois-le échouer pour la bonne raison.
2. Code le minimum pour le faire passer.
3. Lance `npm run check`, plus `npm run test:int` si la tâche touche aux données.
4. Commit, au format des commits existants (`feat(tcg): …`).

Règles :

- Si le plan se révèle faux, n'improvise pas : arrête-toi si l'approche, le périmètre ou les données changent. Pour un détail, corrige `plan.md` dans le même commit.
- Ne supprime ni n'affaiblis un test pour le faire passer.
- Mets à jour le `CLAUDE.md` de l'app si tu changes ce qu'il décrit.

À la fin, vérifie chaque critère d'acceptation dans l'app lancée, pas seulement dans les tests. Résume ce qui marche, ce qui n'est pas vérifié, et invite à lancer `/livrer <slug>` dans une session neuve.
