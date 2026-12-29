---
name: livrer
description: Étape 4 du harnais. Fait relire la branche par un agent indépendant, corrige, puis ouvre la PR.
argument-hint: <slug, ou rien pour un petit correctif>
disable-model-invocation: true
---

Feature : `docs/features/$ARGUMENTS/` (sans argument : petit correctif sans spec, l'attendu vient des commits de la branche).

1. `npm run check` doit être vert et tout doit être commité.
2. Lance l'agent `relecteur` avec le slug et le nom de la branche, sans lui donner ton avis ni l'historique : son regard neuf est tout son intérêt.
3. Traite chaque point bloquant : corrige-le avec un test, ou réfute-le avec une preuve. Relance ensuite un `relecteur` neuf. Après 2 tours avec encore du bloquant, arrête-toi et explique la situation à Alexandre.
4. Coche dans `spec.md` les critères prouvés, commit, pousse la branche et ouvre la PR :
   - ce qui change pour l'utilisateur, en deux phrases ;
   - un tableau critère → preuve ;
   - la migration éventuelle et ses risques ;
   - ce qui n'a pas été vérifié, et quoi regarder sur la preview.
5. Attends la CI et corrige-la si elle échoue.
6. **Validation humaine n° 3.** Donne le lien de la PR et arrête-toi. Tu ne merges jamais : le merge déploie en prod.

Si Alexandre revient après le merge, vérifie que l'app concernée répond en prod et que la feature y est visible.
