# Feature Workflow

Implémente une nouvelle fonctionnalité en suivant le cycle complet orchestré.

## Instructions

Tu dois suivre ce workflow en séquence :

### 1. Analyse fonctionnelle
Utilise l'agent `functional-expert` pour analyser le besoin métier décrit par l'utilisateur :
- Identifier les règles métier
- Mapper les entités DDD impactées
- Produire des critères d'acceptation Given/When/Then

### 2. Plan d'implémentation
Utilise l'agent `orchestrator` pour produire le plan technique détaillé :
- Scanner le codebase existant avec `codebase-scout`
- Identifier tous les fichiers à créer/modifier
- Détailler le contenu attendu pour chaque fichier
- Définir l'ordre d'implémentation

### 3. Implémentation
Délègue l'implémentation aux agents techniques :
- `backend-expert` pour les modifications NestJS/Drizzle
- `frontend-expert` pour les modifications React/Vite
- Paralléliser si front et back sont indépendants

### 4. Revue
Utilise l'agent `code-reviewer` pour valider l'implémentation :
- Conformité DDD
- Qualité TypeScript
- Respect des conventions du CLAUDE.md

### 5. Synthèse
Résume ce qui a été fait :
- Fichiers créés/modifiés
- Décisions d'architecture prises
- Points restants à traiter

## Utilisation
```
/feature <description de la fonctionnalité en langage naturel>
```
