# Inventory POC - Convention & Context

## Langue
- Code, commits, noms de variables, commentaires : **anglais**
- Documentation fonctionnelle, échanges conversationnels avec les agents : **français**

## Architecture
- **Pattern** : DDD + CQRS + Event Sourcing léger
- **Structure** : Monorepo (NX ou Turborepo), apps/ + frontends/ + libs/
- **Bounded Context** : "Inventory Management"

## Stack
- **Backend** : NestJS (TypeScript), Drizzle ORM, PostgreSQL, class-validator, @nestjs/cqrs
- **Frontend** : React 18+ (Vite), TypeScript, Tailwind CSS, shadcn/ui, Zustand, TanStack Query
- **DevOps** : Docker Compose (PostgreSQL + MinIO), NX workspaces

## Layers DDD (Backend)
```
domain/        → Aggregates, Entities, Value Objects, Domain Events (aucune dépendance externe)
application/   → Commands, Queries, Handlers (orchestration)
infrastructure/→ Repositories Drizzle, services externes (S3, STT, LLM)
presentation/  → Controllers REST, DTOs, validation
```

## Conventions de code
- Pas de `any` TypeScript sauf cas justifié avec commentaire `// eslint-disable-next-line`
- Value Objects immutables, validation dans le constructeur
- Un fichier = une responsabilité (pas de barrel exports à rallonge)
- Nommage : PascalCase pour classes/interfaces, camelCase pour fonctions/variables, UPPER_SNAKE pour constantes d'env

## Sub-Agent Routing Rules

### Parallel dispatch (TOUTES les conditions réunies) :
- 3+ tâches indépendantes sur des domaines différents
- Pas d'état partagé entre les tâches
- Pas de chevauchement de fichiers

### Sequential dispatch (UNE condition suffit) :
- Dépendance entre tâches (B a besoin de la sortie de A)
- Fichiers ou état partagé
- Scope flou nécessitant clarification préalable

## Stratégie de modèles (Token Optimization)
- **Opus** : analyse fonctionnelle, architecture, revue de code, décisions de conception
- **Sonnet** : implémentation standard, refactoring, debugging courant
- **Haiku** : exploration codebase, génération de code à partir de plans détaillés, documentation, formatting

## Fichiers de référence
- `_claude_project_context.md` : brief fonctionnel et technique complet
- `.claude/agents/` : agents spécialisés (fonctionnel, frontend, backend, orchestrateur)
- `.claude/commands/` : slash commands réutilisables
- `.claude/skills/` : workflows structurés
