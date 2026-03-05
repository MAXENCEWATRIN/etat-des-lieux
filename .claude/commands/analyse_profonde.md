# Analyse

Analyse fonctionnelle et technique d'une demande SANS générer de code.

## Instructions

Produis une analyse complète en deux phases :

### Phase 1 : Analyse fonctionnelle
Utilise l'agent `functional-expert` :
- Comprendre le besoin métier dans le contexte immobilier/états des lieux
- Lister les règles métier et invariants
- Identifier les entités et Value Objects DDD concernés
- Produire des critères d'acceptation

### Phase 2 : Plan technique
Utilise l'agent `orchestrator` :
- Scanner le codebase existant
- Produire le plan d'implémentation complet (fichiers, signatures, logique)
- Identifier les risques et dépendances

**IMPORTANT** : cette commande ne génère AUCUN code. Elle produit uniquement le plan qui sera ensuite exécutable via `/feature` ou manuellement.

## Utilisation
```
/analyse <description de la fonctionnalité>
```
