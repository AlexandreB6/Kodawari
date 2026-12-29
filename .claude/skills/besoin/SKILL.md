---
name: besoin
description: Étape 1 du harnais. Transforme une idée en spec testable, par une interview.
argument-hint: <idée en une phrase>
disable-model-invocation: true
---

Besoin de départ : $ARGUMENTS

Tu produis une spec, pas du code ni une solution technique.

1. Lis le `CLAUDE.md` racine, celui de l'app concernée et le code du parcours touché. Ne demande jamais ce que le code dit déjà.
2. Interviewe Alexandre avec AskUserQuestion : problème réel, comportement attendu, cas limites (sans session, invité, collection vide, mobile, erreur réseau). Uniquement les questions dont la réponse change la spec. Si l'idée est mauvaise ou trop grosse, dis-le et propose plus petit.
3. Choisis un slug court. Crée la branche `feat/<slug>` depuis `origin/main` à jour, puis écris `docs/features/<slug>/spec.md` :

```markdown
# <Titre>

Statut : brouillon

## Problème
Qui est gêné, par quoi, aujourd'hui.

## Critères d'acceptation
- [ ] **CA1** Étant donné …, quand …, alors …

## Hors périmètre
Ce qu'on ne fait pas, explicitement.

## Questions ouvertes
Vide avant validation.
```

Chaque critère est observable par un utilisateur et peut échouer. « Rapide » ou « intuitif » n'en est pas un. Au-delà de 6 ou 7 critères, propose de découper.

4. **Validation humaine n° 1.** Montre les critères et le hors périmètre, puis attends. Après un accord explicite seulement : `Statut : validé`, commit, et invite à lancer `/plan-tech <slug>` dans une session neuve.
