# US: Gestion des biens meubles - Inventaire du mobilier

## Contexte metier

En droit francais (loi ALUR, decret du 30 mars 2016), l'etat des lieux d'un logement meuble impose un inventaire detaille et chiffre du mobilier mis a disposition du locataire. Cet inventaire mentionne pour chaque objet : designation, quantite et etat.

**Distinction fondamentale** :
- **Element structurel** (existant) : composant fixe du bati (mur, porte, fenetre). Lie a l'inspection. Pas de quantite.
- **Objet mobilier** (nouveau) : bien meuble place dans le logement (table, chaise, fourchette). Lie au **bien** (Property). Possede une **quantite** et un **etat historise** par inspection.

---

## Phase 1 : Backend - Schema DB & Domain (backend-expert)

### 1.1 Ajouter `isFurnished` sur Property

**Fichier** : `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/properties.schema.ts`
- Ajouter colonne `is_furnished: boolean().notNull().default(false)` apres `keySets`

**Fichier** : `apps/inventory-service/src/domain/repositories/property.repository.interface.ts`
- Ajouter `isFurnished: boolean` dans l'interface `Property` (ligne 35, apres `roomConfigs`)

**Fichier** : `apps/inventory-service/src/infrastructure/persistence/repositories/property.repository.ts`
- Ajouter mapping `isFurnished` dans `toDomain()` et `toPersistence()`

### 1.2 Creer le referentiel de mobilier (catalogue)

**Pattern a suivre** : identique a `element-natures.schema.ts` / `element-types.schema.ts`

**CREER** `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/furniture-categories.schema.ts` :
```typescript
// Table furniture_categories : id (uuid PK), code (varchar 50 unique), label (varchar 100), displayOrder (int), createdAt
// Relations: many(furnitureCatalogItems)
```

**CREER** `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/furniture-catalog-items.schema.ts` :
```typescript
// Table furniture_catalog_items : id (uuid PK), categoryId (FK furniture_categories), code (varchar 100), label (varchar 150), displayOrder (int), createdAt
// Index unique: (categoryId, code)
// Relations: one(furnitureCategories)
```

### 1.3 Creer les tables de donnees metier

**CREER** `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/property-furniture-items.schema.ts` :
```typescript
// Table property_furniture_items :
//   id: uuid PK
//   propertyId: FK properties (cascade delete)
//   roomType: varchar(50) NOT NULL -- ex: "KITCHEN", "BEDROOM"
//   roomIndex: integer NOT NULL DEFAULT 0 -- pour "Chambre 1" vs "Chambre 2"
//   catalogItemId: FK furniture_catalog_items (nullable)
//   customLabel: varchar(150) (nullable)
//   expectedQuantity: integer NOT NULL DEFAULT 1 (CHECK >= 1)
//   createdAt, updatedAt
// Index: (propertyId, roomType, roomIndex)
// Contrainte: catalogItemId OU customLabel doit etre non-null
```

**CREER** `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/furniture-assessments.schema.ts` :
```typescript
// Table furniture_assessments :
//   id: uuid PK
//   furnitureItemId: FK property_furniture_items (cascade delete)
//   inspectionId: FK inspections (cascade delete)
//   roomId: FK rooms (cascade delete)
//   observedQuantity: integer NOT NULL DEFAULT 0
//   condition: varchar(20) NOT NULL DEFAULT 'NON_VERIFIE' -- BON|USAGE|DEGRADE|HORS_SERVICE|ABSENT|NON_VERIFIE
//   comment: text (nullable)
//   createdAt, updatedAt
// Index unique: (furnitureItemId, inspectionId) -- un seul constat par objet par inspection
```

### 1.4 Mettre a jour le barrel export des schemas

**Fichier** : `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/index.ts`
- Ajouter les 4 nouveaux exports

### 1.5 Creer le seed du catalogue mobilier

**CREER** `apps/inventory-service/src/infrastructure/persistence/drizzle/seed/furniture-references.seed.ts`

**Pattern a suivre** : identique a `element-references.seed.ts` (upsert avec onConflictDoUpdate)

Categories et items :

```
MEUBLES (displayOrder: 1):
  LIT, MATELAS, SOMMIER, TABLE, CHAISE, CANAPE, FAUTEUIL, BUREAU, TABLE_BASSE,
  TABLE_CHEVET, COMMODE, ARMOIRE, BIBLIOTHEQUE, MEUBLE_TV, BANQUETTE

LITERIE (displayOrder: 2):
  COUETTE, OREILLER, TRAVERSIN, COUVERTURE, PROTEGE_MATELAS

ELECTROMENAGER_MEUBLE (displayOrder: 3):
  LAVE_LINGE, SECHE_LINGE, ASPIRATEUR, FER_A_REPASSER, TABLE_REPASSAGE,
  CAFETIERE, BOUILLOIRE, GRILLE_PAIN

VAISSELLE (displayOrder: 4):
  ASSIETTE_PLATE, ASSIETTE_CREUSE, ASSIETTE_DESSERT, BOL, TASSE, VERRE,
  VERRE_VIN, MUG, FOURCHETTE, COUTEAU, CUILLERE_SOUPE, CUILLERE_CAFE,
  COUTEAU_CUISINE

USTENSILES_CUISINE (displayOrder: 5):
  CASSEROLE, POELE, FAIT_TOUT, COCOTTE, PLAT_FOUR, SALADIER, PASSOIRE,
  SPATULE, LOUCHE, FOUET, OUVRE_BOITE, TIRE_BOUCHON, PLANCHE_DECOUPER

LINGE (displayOrder: 6):
  SERVIETTE_BAIN, DRAP_HOUSSE, DRAP_PLAT, TAIE_OREILLER, TORCHON,
  NAPPE, RIDEAU, TAPIS

DECORATION (displayOrder: 7):
  CADRE_PHOTO, MIROIR_DECO, VASE, LAMPE_TABLE, LAMPE_PIED, HORLOGE,
  COUSSIN

ACCESSOIRES (displayOrder: 8):
  POUBELLE, BALAI, SERPILLERE, SEAU, ETENDOIR, PAILLASSON, CINTRE,
  PANIER_LINGE

AUTRE (displayOrder: 99):
  NON_CATALOGUE
```

### 1.6 Creer les identifiers DDD

**CREER** `apps/inventory-service/src/domain/identifiers/furniture-item.id.ts` :
```typescript
// Pattern identique a element.id.ts : extends UUIDIdentifier, static create(), static fromString()
```

**CREER** `apps/inventory-service/src/domain/identifiers/furniture-assessment.id.ts` :
```typescript
// Pattern identique
```

**Mettre a jour** `apps/inventory-service/src/domain/identifiers/index.ts` : ajouter les 2 exports

### 1.7 Creer les interfaces repository

**CREER** `apps/inventory-service/src/domain/repositories/furniture-reference.repository.interface.ts` :
```typescript
export interface FurnitureCategoryRef {
  id: string; code: string; label: string;
  items: FurnitureCatalogItemRef[];
}
export interface FurnitureCatalogItemRef {
  id: string; code: string; label: string;
}
export interface IFurnitureReferenceRepository {
  findAllCategories(): Promise<FurnitureCategoryRef[]>;
  findCategoryByCode(code: string): Promise<FurnitureCategoryRef | null>;
  findItemByCode(categoryCode: string, itemCode: string): Promise<FurnitureCatalogItemRef | null>;
}
export const FURNITURE_REFERENCE_REPOSITORY = Symbol('IFurnitureReferenceRepository');
```

**CREER** `apps/inventory-service/src/domain/repositories/furniture-item.repository.interface.ts` :
```typescript
export interface PropertyFurnitureItem {
  id: string; propertyId: string;
  roomType: string; roomIndex: number;
  catalogItemId: string | null; customLabel: string | null;
  categoryCode: string; categoryLabel: string;
  itemCode: string; itemLabel: string;
  expectedQuantity: number;
}
export interface FurnitureAssessment {
  id: string; furnitureItemId: string;
  inspectionId: string; roomId: string;
  observedQuantity: number; condition: string; comment: string | null;
}
export interface IFurnitureItemRepository {
  findByProperty(propertyId: string): Promise<PropertyFurnitureItem[]>;
  findByPropertyRoom(propertyId: string, roomType: string, roomIndex: number): Promise<PropertyFurnitureItem[]>;
  saveItems(propertyId: string, items: Omit<PropertyFurnitureItem, 'id' | 'categoryCode' | 'categoryLabel' | 'itemCode' | 'itemLabel'>[]): Promise<void>;
  deleteByProperty(propertyId: string): Promise<void>;
  findAssessments(inspectionId: string, roomId: string): Promise<FurnitureAssessment[]>;
  saveAssessment(assessment: Omit<FurnitureAssessment, 'id'>): Promise<FurnitureAssessment>;
  upsertAssessment(assessment: Omit<FurnitureAssessment, 'id'>): Promise<FurnitureAssessment>;
}
export const FURNITURE_ITEM_REPOSITORY = Symbol('IFurnitureItemRepository');
```

**Mettre a jour** `apps/inventory-service/src/domain/repositories/index.ts` : ajouter les 2 exports

### 1.8 Creer les implementations Drizzle des repositories

**CREER** `apps/inventory-service/src/infrastructure/persistence/repositories/furniture-reference.repository.ts`
- Pattern identique a `element-reference.repository.ts`

**CREER** `apps/inventory-service/src/infrastructure/persistence/repositories/furniture-item.repository.ts`
- Implementer `IFurnitureItemRepository` avec Drizzle
- Pour `findByProperty` / `findByPropertyRoom` : JOIN avec furniture_catalog_items + furniture_categories pour remonter les labels
- Pour `upsertAssessment` : onConflict sur (furnitureItemId, inspectionId)

**Mettre a jour** `apps/inventory-service/src/infrastructure/persistence/repositories/repositories.module.ts` :
- Ajouter les 2 nouveaux repositories dans providers et exports

### 1.9 Migration DB

Executer `npx drizzle-kit generate` puis `npx drizzle-kit push` depuis `apps/inventory-service/`.
Puis lancer le seed du catalogue mobilier.

---

## Phase 2 : Backend - Application Layer (backend-expert)

### 2.1 Mettre a jour les DTOs Property

**Fichier** : `apps/inventory-service/src/presentation/dtos/property.dto.ts`
- `CreatePropertyDto` : ajouter `@IsOptional() @IsBoolean() isFurnished?: boolean`
- `UpdatePropertyDto` : ajouter `@IsOptional() @IsBoolean() isFurnished?: boolean`
- `PropertyResponseDto` : ajouter `isFurnished!: boolean`

### 2.2 Mettre a jour le controller Properties

**Fichier** : `apps/inventory-service/src/presentation/controllers/properties.controller.ts`
- Mapper `isFurnished` dans create/update
- Ajouter endpoints REST pour les furniture items :
  - `GET /properties/:id/furniture` -> liste items par property groupes par room
  - `PUT /properties/:id/furniture` -> remplace tous les items d'un property (bulk save)
  - `GET /properties/:id/furniture/catalog` -> retourne le catalogue complet (categories + items)

### 2.3 Ajouter endpoints pour les assessments

**Fichier** : `apps/inventory-service/src/presentation/controllers/inspections.controller.ts`
- `GET /inspections/:inspectionId/rooms/:roomId/furniture` -> assessments de la piece
- `PUT /inspections/:inspectionId/rooms/:roomId/furniture/:furnitureItemId` -> upsert assessment

### 2.4 CQRS Handlers

**CREER** `apps/inventory-service/src/application/queries/get-furniture-catalog/` :
- Query + Handler : retourne toutes les categories avec leurs items

**CREER** `apps/inventory-service/src/application/queries/get-property-furniture/` :
- Query + Handler : retourne les furniture items d'un property groupes par (roomType, roomIndex)

**CREER** `apps/inventory-service/src/application/commands/save-property-furniture/` :
- Command + Handler : bulk save des furniture items pour un property (delete + insert)

**CREER** `apps/inventory-service/src/application/queries/get-room-furniture-assessments/` :
- Query + Handler : retourne les assessments d'une piece pour une inspection

**CREER** `apps/inventory-service/src/application/commands/upsert-furniture-assessment/` :
- Command + Handler : upsert d'un assessment (cree ou met a jour)

**Mettre a jour** `apps/inventory-service/src/application/application.module.ts` :
- Enregistrer les 5 nouveaux handlers

### 2.5 Enrichir le contexte IA

**Fichier** : `apps/inventory-service/src/infrastructure/services/llm-agent/llm-agent.interface.ts`
- Ajouter dans `AgentContext` :
```typescript
furnitureItems?: Array<{
  itemLabel: string;
  categoryLabel: string;
  expectedQuantity: number;
}>;
```
- Ajouter `FurnitureCandidate` dans les resultats :
```typescript
export interface FurnitureCandidate {
  tempId: string;
  furnitureItemLabel: string;
  categoryCode: string;
  observedQuantity: number;
  condition: string;
  comment: string;
}
```
- Ajouter `furnitureCandidates?: FurnitureCandidate[]` dans `AgentResult`

**Fichier** : `apps/inventory-service/src/infrastructure/services/llm-agent/llm-agent.prompt.ts`
- Dans `buildRoomConsolidationSystemPrompt()`, ajouter un bloc conditionnel :
```
## INVENTAIRE MOBILIER ATTENDU DANS CETTE PIECE
(liste des objets avec quantites)
Si l'audio mentionne des meubles/objets, utilise le tool create_furniture_assessment.
Signale les objets manquants ou en ecart de quantite.
```

**Fichier** : `apps/inventory-service/src/infrastructure/services/llm-agent/llm-agent-tool-definitions.ts`
- Ajouter `create_furniture_assessment` dans `ROOM_CONSOLIDATION_TOOLS` :
```typescript
{
  type: 'function',
  function: {
    name: 'create_furniture_assessment',
    description: "Cree un constat pour un objet mobilier dans la piece...",
    parameters: {
      properties: {
        itemLabel: { type: 'string', description: "Label de l'objet (ex: Fourchette)" },
        categoryCode: { type: 'string', description: "Code categorie (ex: VAISSELLE)" },
        observedQuantity: { type: 'number', description: "Quantite constatee" },
        condition: { type: 'string', enum: ['BON','USAGE','DEGRADE','HORS_SERVICE','ABSENT'] },
        comment: { type: 'string', description: "Observations" }
      },
      required: ['itemLabel', 'condition']
    }
  }
}
```

### 2.6 Mettre a jour FinalizeRoomHandler

**Fichier** : `apps/inventory-service/src/application/commands/finalize-room/finalize-room.handler.ts`
- Injecter `FURNITURE_ITEM_REPOSITORY`
- Si `property.isFurnished`, charger les furniture items de la piece via le mapping roomType
- Les passer dans `context.furnitureItems`
- Traiter les `furnitureCandidates` retournes par l'IA

### 2.7 Mettre a jour le rapport / PDF

**Fichier** : `apps/inventory-service/src/infrastructure/services/pdf/pdf.interface.ts`
- Ajouter dans `PdfRoomData` :
```typescript
furnitureItems?: Array<{
  label: string; categoryLabel: string;
  expectedQuantity: number; observedQuantity: number;
  condition: string; comment: string | null;
}>;
```

**Fichier** : `apps/inventory-service/src/infrastructure/services/pdf/pdf-template-sections.ts`
- Ajouter une section "Inventaire du mobilier" dans `generateRoomPage()` avec tableau (Objet | Qte attendue | Qte constatee | Ecart | Etat)

**Fichier** : `apps/inventory-service/src/application/queries/get-inspection-report/get-inspection-report.handler.ts`
- Charger les assessments par piece et les inclure dans le DTO

**Fichier** : `apps/inventory-service/src/application/queries/get-room-detail/get-room-detail.handler.ts`
- Si property.isFurnished, charger les furniture items + assessments et les inclure dans la reponse

---

## Phase 3 : Frontend - Types & API (frontend-expert)

### 3.1 Types

**CREER** `frontends/inventory-app/src/shared/types/furniture.types.ts` :
```typescript
export interface FurnitureCategory {
  id: string; code: string; label: string;
  items: FurnitureCatalogItem[];
}
export interface FurnitureCatalogItem {
  id: string; code: string; label: string;
}
export type FurnitureCondition = 'BON' | 'USAGE' | 'DEGRADE' | 'HORS_SERVICE' | 'ABSENT' | 'NON_VERIFIE';
export interface PropertyFurnitureItem {
  id: string; propertyId: string;
  roomType: string; roomIndex: number;
  catalogItemId: string | null; customLabel: string | null;
  categoryCode: string; categoryLabel: string;
  itemCode: string; itemLabel: string;
  expectedQuantity: number;
}
export interface FurnitureAssessment {
  id: string; furnitureItemId: string;
  inspectionId: string; roomId: string;
  observedQuantity: number; condition: FurnitureCondition;
  comment: string | null;
}
export interface FurnitureCandidate {
  tempId: string; furnitureItemLabel: string;
  categoryCode: string; observedQuantity: number;
  condition: string; comment: string;
}
```

**Mettre a jour** `frontends/inventory-app/src/shared/types/property.types.ts` :
- `Property` : ajouter `isFurnished: boolean`
- `CreatePropertyInput` : ajouter `isFurnished?: boolean`
- `UpdatePropertyInput` : ajouter `isFurnished?: boolean`

### 3.2 Constantes mobilier

**CREER** `frontends/inventory-app/src/shared/constants/furniture-categories.ts` :
- Icones Lucide par categorie (Sofa, UtensilsCrossed, Bed, Lamp, Shirt, Palette, Wrench, Package)
- Map `FURNITURE_CATEGORY_CONFIGS` avec code, label, Icon

### 3.3 API client

**CREER** `frontends/inventory-app/src/features/furniture/api/furniture.api.ts` :
```typescript
getCatalog(): Promise<FurnitureCategory[]>
getPropertyFurniture(propertyId: string): Promise<PropertyFurnitureItem[]>
savePropertyFurniture(propertyId: string, items: ...): Promise<void>
getRoomAssessments(inspectionId: string, roomId: string): Promise<FurnitureAssessment[]>
upsertAssessment(inspectionId: string, roomId: string, data: ...): Promise<FurnitureAssessment>
```

### 3.4 Hooks TanStack Query

**CREER** `frontends/inventory-app/src/features/furniture/hooks/useFurnitureCatalog.ts`
**CREER** `frontends/inventory-app/src/features/furniture/hooks/usePropertyFurniture.ts`
**CREER** `frontends/inventory-app/src/features/furniture/hooks/useRoomFurnitureAssessments.ts`
**CREER** `frontends/inventory-app/src/features/furniture/hooks/useFurnitureMutations.ts`

---

## Phase 4 : Frontend - Composants (frontend-expert)

### 4.1 FurniturePicker (creation/edition du bien)

**CREER** `frontends/inventory-app/src/features/furniture/components/FurniturePicker.tsx`

Comportement :
- Recoit en props : `propertyRoomConfigs: RoomConfig[]`, `value: PropertyFurnitureItem[]`, `onChange`
- Affiche une liste des pieces configurees (depuis roomConfigs)
- Au clic sur une piece, ouvre un panneau/modal avec le catalogue groupe par categorie (accordeon)
- Chaque item du catalogue a une checkbox + input quantite (defaut 1, min 1)
- En bas du panneau, champ "Autre objet" pour saisie libre (categorie AUTRE)
- Pattern visuel inspire du `RoomPicker` existant : grille de boutons avec badges de comptage

### 4.2 FurnitureItemsList (page piece pendant inspection)

**CREER** `frontends/inventory-app/src/features/furniture/components/FurnitureItemsList.tsx`

Comportement :
- Affiche les objets mobiliers groupes par categorie
- Chaque objet montre : icone categorie, label, quantite attendue vs constatee, badge condition
- Possibilite de modifier condition et quantite constatee inline
- Indicateur visuel pour les ecarts (rouge si manque, orange si degradation)
- Style compact : petites cartes/chips comme demande

### 4.3 FurnitureConditionBadge

**CREER** `frontends/inventory-app/src/features/furniture/components/FurnitureConditionBadge.tsx`
- Reutilise le meme style que les badges condition des elements
- Ajouter le cas "ABSENT" (couleur rouge distincte)

### 4.4 FurnitureCandidatesReview (review IA)

**CREER** `frontends/inventory-app/src/features/furniture/components/FurnitureCandidatesReview.tsx`
- Section separee dans la modal de review (sous les ElementCandidates existants)
- Chaque candidat mobilier : label, quantite (editable), condition (select), commentaire
- Liste des objets attendus non mentionnes par l'IA (indicateur "non mentionne")

### 4.5 Integrations dans les pages existantes

**Mettre a jour** `frontends/inventory-app/src/features/properties/components/PropertyForm.tsx` :
- Ajouter un Switch "Bien meuble" sous le RoomPicker
- Si active, afficher le `FurniturePicker` sous le switch
- Passer les roomConfigs au FurniturePicker pour lister les pieces

**Mettre a jour** `frontends/inventory-app/src/pages/PropertyDetailPage.tsx` :
- Si `property.isFurnished`, afficher un badge "Meuble" et la section mobilier par piece

**Mettre a jour** `frontends/inventory-app/src/pages/RoomDetailPage.tsx` :
- Si bien meuble, ajouter une section "Mobilier" sous la section "Elements"
- Utiliser `FurnitureItemsList` avec les assessments de la piece

**Mettre a jour** la modal de review IA (composant qui affiche les ElementCandidates) :
- Ajouter la section `FurnitureCandidatesReview` si `furnitureCandidates` non vide

**Mettre a jour** `frontends/inventory-app/src/features/inspections/components/ReportRoomSection.tsx` :
- Ajouter une section "Inventaire du mobilier" si le bien est meuble

---

## Phase 5 : Validation & Tests

### 5.1 Type-check
- `cd apps/inventory-service && npx tsc --noEmit`
- `cd frontends/inventory-app && npx tsc --noEmit`

### 5.2 Migration DB
- `npx drizzle-kit generate` + `npx drizzle-kit push`
- Run seed catalogue mobilier

### 5.3 Tests manuels
- Creer un bien meuble avec des objets dans 2 pieces
- Lancer un etat des lieux et verifier la section mobilier dans la piece
- Tester la dictee audio avec mention de meubles
- Generer le PDF et verifier la section inventaire

---

## Ordre d'implementation et agents

| Etape | Agent | Description | Dependance |
|-------|-------|-------------|------------|
| 1 | backend-expert | Phase 1.1-1.4 : schemas DB + colonne isFurnished | - |
| 2 | backend-expert | Phase 1.5 : seed catalogue mobilier | 1 |
| 3 | backend-expert | Phase 1.6-1.8 : identifiers + repositories domain + impl Drizzle | 1 |
| 4 | backend-expert | Phase 2.1-2.3 : DTOs + endpoints REST | 3 |
| 5 | backend-expert | Phase 2.4 : CQRS handlers (queries + commands) | 3, 4 |
| 6 | backend-expert | Phase 2.5-2.6 : integration IA (prompt + tools + finalize handler) | 5 |
| 7 | backend-expert | Phase 2.7 : rapport / PDF | 5 |
| 8 | frontend-expert | Phase 3 : types + constantes + API client + hooks | 4 |
| 9 | frontend-expert | Phase 4.1 : FurniturePicker + integration PropertyForm | 8 |
| 10 | frontend-expert | Phase 4.2-4.3 : FurnitureItemsList + badges + integration RoomDetailPage | 8 |
| 11 | frontend-expert | Phase 4.4-4.5 : FurnitureCandidatesReview + integration review modal + report | 8, 6 |
| 12 | code-reviewer | Phase 5 : type-check + review qualite | 1-11 |

### Parallelisation possible
- Etapes 1+2+3 sequentielles (backend fondation)
- Etapes 4+5 sequentielles (backend application)
- Etapes 6 et 7 parallelisables (IA et PDF independants)
- Etape 8 peut demarrer des que 4 est fini
- Etapes 9 et 10 parallelisables (composants frontend independants)
- Etape 11 depend de 6 (integration IA) + 8 (types)

---

## Regles metier clefs (invariants)

1. `isFurnished = false` -> aucun furniture item ne peut exister, section masquee partout
2. Un `PropertyFurnitureItem` a soit `catalogItemId` non-null, soit `customLabel` non-null (jamais les deux null)
3. `expectedQuantity >= 1` toujours
4. `observedQuantity >= 0` (0 = absent)
5. Un seul `FurnitureAssessment` par couple (furnitureItemId, inspectionId)
6. Si `observedQuantity = 0` et `condition != ABSENT`, forcer condition a `ABSENT`
7. Les furniture items survivent entre inspections (lies au Property, pas a l'Inspection)
8. Les assessments sont historises par inspection (un par objet par inspection)
9. Le prompt IA recoit les furniture items UNIQUEMENT si `property.isFurnished = true`
10. L'ELECTROMENAGER des elements (nature `ELECTROMENAGER` existante = equipements du bati type plaque/four) reste distinct du mobilier (categorie `ELECTROMENAGER_MEUBLE` = lave-linge portable, cafetiere, etc.)

---

## Decisions de design

- **Table relationnelle** (pas JSONB) pour les furniture items : permet requetes, historisation, integrite referentielle
- **Catalogue global** partage entre tous les biens (pas par agence) -- suffisant pour le POC
- **Pas de templates** de mobilier par type de bien pour le POC (saisie manuelle)
- **Pas de photos** pour les objets mobiliers dans cette US (peut etre ajoute plus tard)
- **Pas de comparaison entree/sortie** pour les meubles dans cette US (reporter)
- Le mapping piece (Property roomType) -> piece (Inspection room name) se fait via la convention existante `getRoomTypeFromName`
