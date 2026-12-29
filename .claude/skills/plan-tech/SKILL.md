---
name: plan-tech
description: Étape 2 du harnais. Écrit le plan technique d'une spec validée.
argument-hint: <slug>
disable-model-invocation: true
---

Feature : `docs/features/$ARGUMENTS/`

Si `spec.md` n'a pas `Statut : validé`, arrête-toi et dis-le. Travaille sur la branche `feat/$ARGUMENTS`.

1. Lis la spec, les `CLAUDE.md` concernés et le code réel à modifier. Vérifie dans la doc (context7) toute API dont tu n'es pas sûr.
2. Cherche ce qui existe déjà et peut servir avant de créer quoi que ce soit.
3. Écris `plan.md` à côté de la spec :

```markdown
# Plan : <titre>

Statut : brouillon

## Approche
Quelques phrases : la solution, et pourquoi elle plutôt que l'alternative évidente.

## Tâches
1. <résultat vérifiable> — fichiers : …

## Tests
| Critère | Test | Type (unitaire, intégration, navigateur, manuel) |

## Données
Migration : aucune, ou laquelle. Compatible avec le code encore en prod pendant le déploiement ? Retour arrière ?

## Risques
```

Chaque critère a au moins un test. « Manuel » est permis si tu expliques pourquoi l'automatiser ne vaut pas le coup. Chaque tâche tient dans un commit et laisse `npm run check` vert.

4. **Validation humaine n° 2.** Résume l'approche, la migration et les risques en termes simples, avec le pourquoi, puis attends. Après un accord explicite seulement : `Statut : validé`, commit, et invite à lancer `/construire <slug>` dans une session neuve.
