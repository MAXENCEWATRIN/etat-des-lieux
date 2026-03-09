# Suivi des Modifications Post-Developpement

Ce fichier centralise toutes les modifications, corrections et evolutions apportees apres la phase initiale de developpement (Phases 1-9).

---

## Legende des Statuts

| Statut | Description |
|--------|-------------|
| EN ATTENTE | Modification identifiee, non commencee |
| EN COURS | Travail en cours |
| TERMINE | Implementation terminee |
| ANNULE | Modification annulee ou reportee |

## Legende des Types

| Type | Description |
|------|-------------|
| BUG | Correction de bug |
| FEATURE | Nouvelle fonctionnalite |
| IMPROVEMENT | Amelioration d'une fonctionnalite existante |
| REFACTOR | Refactorisation de code |
| UI/UX | Modification interface utilisateur |
| PERF | Optimisation de performance |
| DOC | Documentation |

---

## Modifications

### [M001] - Header chevauche les boutons des composants
- **Date** : 2026-02-05
- **Type** : BUG
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Le header fixe (z-50, h-16) se positionnait au-dessus des boutons des composants
  - Sur desktop, le padding-top du contenu (`lg:pt-6` = 24px) etait insuffisant pour compenser la hauteur du header (64px)
  - Les boutons en haut des pages etaient partiellement caches par le header
- **Fichiers concernes** :
  - `frontends/inventory-app/src/shared/components/layout/Layout.tsx`
- **Solution implementee** :
  - Deplace le `pt-16` (64px) sur le `<main>` pour garantir que tout le contenu passe sous le header
  - Supprime les padding-top conditionnels (`pt-20 lg:pt-6`) qui causaient l'incoherence
  - Le contenu a maintenant un espacement uniforme sous le header fixe
- **Notes** :
  - Le header fait `h-16` (64px), le main a maintenant `pt-16` (64px) = alignement parfait

---

### [M002] - Creation de points d'attention depuis l'ecran Etats des lieux
- **Date** : 2026-02-05
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Permettre la creation de points d'attention en cliquant sur une piece
  - Uniquement disponible si l'etat des lieux est IN_PROGRESS
  - Modale avec : categorie, description (texte ou audio selon mode), upload photos (max 5)
- **Fichiers crees** :
  - `frontends/inventory-app/src/features/attention-points/components/CreateAttentionPointDialog.tsx`
  - `frontends/inventory-app/src/features/attention-points/components/PhotoUploadGrid.tsx`
  - `frontends/inventory-app/src/features/attention-points/components/CategorySelect.tsx`
  - `frontends/inventory-app/src/features/attention-points/hooks/useCreateAttentionPointWithPhotos.ts`
- **Fichiers modifies** :
  - `frontends/inventory-app/src/features/inspections/components/RoomCard.tsx` - Ajout bouton "Signaler un probleme"
  - `frontends/inventory-app/src/features/inspections/components/RoomList.tsx` - Passage des props
  - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx` - Integration du dialog
  - `frontends/inventory-app/src/features/attention-points/components/index.ts` - Exports
  - `frontends/inventory-app/src/features/attention-points/hooks/index.ts` - Exports
- **Solution implementee** :
  - Pattern Create + Initial Review : upload photos -> create point -> create review
  - Reutilisation des composants TextReviewInput et AudioReviewInput
  - Support mode mock (texte) et whisper (audio)
  - Validation : categorie requise + description requise
- **Notes** :
  - Les photos sont uploadees vers la room puis referencees dans la review
  - Progress indicator pendant l'upload multi-etapes

---

### [M003] - Erreur 500 lors de la creation d'un point d'attention
- **Date** : 2026-02-05
- **Type** : BUG
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Erreur PostgreSQL `22P02` : `string_to_uuid` avec parametre vide
  - Le repository `attention-point.repository.ts` mettait `inspectionId: ''` (chaine vide)
  - La colonne `inspection_id` dans `point_reviews` est un UUID NOT NULL
- **Fichiers modifies** :
  - `apps/inventory-service/src/domain/entities/attention-point.entity.ts` - Ajout `inspectionId` dans interface `PointReview` et methode `review()`
  - `apps/inventory-service/src/domain/aggregates/inventory-inspection.aggregate.ts` - Passage de `this.id.value` a `review()`
  - `apps/inventory-service/src/infrastructure/persistence/repositories/attention-point.repository.ts` - Utilisation de `review.inspectionId`
- **Solution implementee** :
  - Ajout du champ `inspectionId` dans l'interface `PointReview`
  - L'aggregate passe son propre ID lors de l'appel a `attentionPoint.review()`
  - Le repository utilise maintenant `review.inspectionId` au lieu d'une chaine vide
- **Notes** :
  - Respect du pattern DDD : l'inspectionId est maintenant parte integrante du domain model

---

### [M004] - Reactivite frontend apres operations CRUD
- **Date** : 2026-02-06
- **Type** : IMPROVEMENT
- **Statut** : TERMINE
- **Priorite** : Moyenne
- **Description** :
  - Le frontend ne se rafraichissait pas automatiquement apres certaines operations
  - Les listes n'etaient pas mises a jour apres creation/modification d'elements
  - Certaines invalidations de queries etaient incompletes ou manquantes
- **Fichiers modifies** :
  - `frontends/inventory-app/src/features/inspections/hooks/useInspectionMutations.ts`
    - `useCreateInspection` : ajout invalidation `inspectionKeys.all`
    - `useUploadPhoto` : ajout invalidation `inspectionKeys.all`
    - `useGeneratePdf` : ajout invalidation `inspectionKeys.all`
  - `frontends/inventory-app/src/features/attention-points/hooks/useAttentionPointMutations.ts`
    - `useCreateAttentionPoint` : ajout invalidation `attentionPointKeys.all`
  - `frontends/inventory-app/src/features/attention-points/hooks/useCreateAttentionPointWithPhotos.ts`
    - Ajout invalidation `attentionPointKeys.all`
    - Remplacement query key hardcodee par `inspectionKeys.detail()` et `inspectionKeys.all`
- **Solution implementee** :
  - Ajout d'invalidations globales (`*.all`) pour assurer la reactivite des listes
  - Utilisation coherente des query keys definies dans les factories
  - Les mutations invalident maintenant toutes les queries potentiellement affectees
- **Notes** :
  - Pattern React Query : invalidate queries on mutation success
  - Les hooks `usePropertyMutations` et `useReviewAttentionPoint` avaient deja les bonnes invalidations

---

### [M005] - Navigation depuis les cartes de pieces vers les points d'attention
- **Date** : 2026-02-06
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Moyenne
- **Description** :
  - Rendre les encarts "pieces" cliquables dans l'ecran Etat des lieux
  - Navigation vers la liste des points d'attention filtree par propriete
  - Indicateur visuel (chevron) pour indiquer l'interactivite
- **Fichiers modifies** :
  - `frontends/inventory-app/src/features/inspections/components/RoomCard.tsx`
    - Ajout prop `onNavigateToAttentionPoints`
    - Card cliquable avec gestion des clics sur boutons/inputs
    - Ajout chevron indicateur
  - `frontends/inventory-app/src/features/inspections/components/RoomList.tsx`
    - Ajout prop `onNavigateToAttentionPoints` et passage aux RoomCards
  - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx`
    - Handler de navigation vers `/attention-points?propertyId=...`
  - `frontends/inventory-app/src/pages/AttentionPointsPage.tsx`
    - Lecture du `propertyId` depuis URL (useSearchParams)
    - Pre-selection du filtre propriete depuis URL
    - Synchronisation URL/state
- **Solution implementee** :
  - Navigation avec query parameter pour le filtrage
  - Le filtre propriete est pre-selectionne automatiquement
  - Les clics sur boutons/inputs ne declenchent pas la navigation

---

### [M006] - Separation photos 360 et photos des points d'attention
- **Date** : 2026-02-06
- **Type** : UI/UX
- **Statut** : TERMINE
- **Priorite** : Moyenne
- **Description** :
  - Differencier visuellement les photos 360 (panoramiques de piece) des photos de points d'attention
  - Afficher les photos avec leurs vraies URLs (correction du bug `/api/photos/${id}`)
  - Miniatures cliquables dans l'historique des revisions
- **Fichiers modifies** :
  - Backend :
    - `apps/inventory-service/src/application/dtos/attention-point-history.dto.ts`
      - Ajout interface `PhotoDto` avec `storageUrl` et `thumbnailUrl`
      - Ajout champ `photos: PhotoDto[]` dans `ReviewHistoryDto`
    - `apps/inventory-service/src/application/queries/get-attention-point-history/get-attention-point-history.handler.ts`
      - Resolution des URLs de photos depuis la table `photos360`
      - Mapping des IDs vers les objets photo complets
    - `apps/inventory-service/src/presentation/dtos/attention-point.dto.ts`
      - Ajout `PhotoResponseDto` et `photos` dans `PointReviewResponseDto`
  - Frontend :
    - `frontends/inventory-app/src/shared/types/attention-point.types.ts`
      - Ajout interface `Photo` avec URLs
      - Ajout `photos: Photo[]` dans `PointReview`
    - `frontends/inventory-app/src/features/attention-points/components/ReviewHistoryItem.tsx`
      - Affichage des miniatures de photos avec `Photo360Thumbnail`
      - Prop `onViewPhoto` pour ouvrir le viewer
    - `frontends/inventory-app/src/features/attention-points/components/ReviewHistory.tsx`
      - Passage du handler `onViewPhoto` aux items
    - `frontends/inventory-app/src/pages/AttentionPointReviewPage.tsx`
      - Utilisation des vraies URLs de photos (`storageUrl`)
      - Handler `handleViewReviewPhoto` pour les photos de reviews
- **Solution implementee** :
  - L'API retourne maintenant les objets photo complets avec URLs
  - Les photos sont affichees en miniatures dans l'historique des revisions
  - Le viewer photo fonctionne avec les vraies URLs S3/MinIO
- **Notes** :
  - Correction du bug ou les photos utilisaient `/api/photos/${id}` (endpoint inexistant)
  - Les photos 360 de la room restent distinctes des photos des reviews

---

### [M007] - Filtre par piece sur la page Points d'attention
- **Date** : 2026-02-06
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Moyenne
- **Description** :
  - Ajouter un filtre par piece sur la page Points d'attention
  - Pre-filtrer par la piece cliquee depuis l'ecran Etat des lieux
  - Liste deroulante avec "Toutes les pieces" en premiere position
  - Les pieces disponibles sont extraites dynamiquement des points d'attention
- **Fichiers modifies** :
  - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx`
    - Navigation avec parametre `room` en plus de `propertyId`
  - `frontends/inventory-app/src/pages/AttentionPointsPage.tsx`
    - Ajout du state `selectedRoom` et lecture depuis URL
    - Ajout du Select pour filtrer par piece avec icone DoorOpen
    - Extraction dynamique des pieces depuis les points d'attention
    - Reset automatique du filtre piece si plus disponible
    - Synchronisation URL avec les filtres
- **Solution implementee** :
  - Navigation : `/attention-points?propertyId=...&room=...`
  - Le filtre piece liste uniquement les pieces ayant des points d'attention
  - Le filtre piece est reinitialise si on change de propriete
  - "Toutes les pieces" permet de voir tous les points d'attention
- **Notes** :
  - Le filtre piece depend du filtre propriete (pieces filtrees par propriete)
  - Les noms de pieces sont tries alphabetiquement

---

### [M008] - Images sample pour le seed de donnees
- **Date** : 2026-02-06
- **Type** : IMPROVEMENT
- **Statut** : TERMINE
- **Priorite** : Basse
- **Description** :
  - Creer un dossier `sample_pictures/` a la racine avec des images exemples
  - Modifier le script `db:seed` pour uploader les images vers MinIO/S3
  - Permettre aux developpeurs de tester avec des images realistes
- **Fichiers crees** :
  - `sample_pictures/README.md` - Documentation de la structure
  - `sample_pictures/rooms/` - Photos de pieces (salon, cuisine, chambre, etc.)
  - `sample_pictures/attention_points/` - Photos par categorie (degradation, equipment, etc.)
  - `apps/inventory-service/scripts/download-sample-images.ts` - Script de telechargement
- **Fichiers modifies** :
  - `apps/inventory-service/scripts/seed.ts`
    - Ajout client S3 pour upload des images
    - Lecture des images depuis sample_pictures/
    - Upload vers MinIO avec URLs reelles
    - Association des photos aux reviews de points d'attention
  - `apps/inventory-service/package.json`
    - Ajout script `db:download-images`
- **Solution implementee** :
  - Structure de dossiers organisee par type (rooms, attention_points/category)
  - Script `db:download-images` telecharge des images depuis Picsum.photos
  - Script `db:seed` detecte et uploade les images vers S3/MinIO
  - Les URLs en base de donnees pointent vers les vraies images
- **Utilisation** :
  ```bash
  cd apps/inventory-service
  npm run db:download-images  # Telecharge les images sample
  npm run db:seed             # Seed avec upload vers MinIO
  ```
- **Notes** :
  - Fonctionne sans images (fallback sur URLs placeholder)
  - Images Picsum utilisees par defaut (libres de droits)
  - Possibilite d'utiliser ses propres images JPEG

---

### [M009] - Agent IA de reformulation de texte
- **Date** : 2026-02-10
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Ajout d'un service d'agent IA qui reformule le texte des reviews
  - Le texte brut (STT ou saisie manuelle) est traite par un LLM pour produire un texte structure et professionnel
  - Support multi-provider : OpenAI, Anthropic (Claude), Google Gemini
  - Configurable via variables d'environnement (LLM_ENABLED, LLM_PROVIDER, LLM_MODEL)
  - Graceful degradation : en cas d'erreur LLM, le texte brut est conserve
- **Fichiers crees** :
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/text-reformulation.interface.ts` - Interface + DI token
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/text-reformulation.prompt.ts` - System prompt specialise inspection immobiliere
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/mock-text-reformulation.service.ts` - Service mock (passthrough)
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/openai-text-reformulation.service.ts` - Provider OpenAI
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/anthropic-text-reformulation.service.ts` - Provider Anthropic
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/gemini-text-reformulation.service.ts` - Provider Google Gemini
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/text-reformulation.module.ts` - Module factory
  - `apps/inventory-service/src/infrastructure/services/text-reformulation/index.ts` - Barrel export
- **Fichiers modifies** :
  - `apps/inventory-service/src/infrastructure/infrastructure.module.ts` - Enregistrement TextReformulationModule
  - `apps/inventory-service/src/application/commands/review-attention-point/review-attention-point.handler.ts` - Integration reformulation apres STT
  - `apps/inventory-service/.env` - Ajout LLM_PROVIDER, LLM_MODEL, ANTHROPIC_API_KEY, GOOGLE_API_KEY
  - `apps/inventory-service/src/presentation/controllers/config.controller.ts` - Exposition llmProvider et llmModel
  - `apps/inventory-service/src/presentation/dtos/config-response.dto.ts` - Ajout champs llmProvider et llmModel
  - `frontends/inventory-app/src/shared/types/config.types.ts` - Ajout LlmProvider et champs dans AppConfig
  - `frontends/inventory-app/src/core/stores/config.store.ts` - Ajout llmProvider et llmModel dans le store
- **Solution implementee** :
  - Architecture multi-provider suivant le meme pattern factory que speech-to-text
  - System prompt specialise pour les rapports d'inspection immobiliere francais
  - Le VoiceNote value object stocke rawTranscription (brut) et improvedTranscription (reformule)
  - displayTranscription retourne le texte ameliore si disponible, sinon le texte brut
  - Try/catch dans le handler : si le LLM echoue, le texte brut est utilise (pas d'erreur bloquante)
- **Configuration** :
  ```env
  LLM_ENABLED=false          # Active/desactive la reformulation
  LLM_PROVIDER=openai        # openai | anthropic | gemini
  LLM_MODEL=gpt-4.1-mini     # Modele specifique au provider
  OPENAI_API_KEY=...         # Cle API OpenAI (aussi utilisee pour Whisper)
  ANTHROPIC_API_KEY=...      # Cle API Anthropic
  GOOGLE_API_KEY=...         # Cle API Google
  ```
- **Notes** :
  - Meme si Whisper est desactive, le texte saisi manuellement passe par l'agent de reformulation
  - Le mock service retourne le texte tel quel (mode developpement)
  - Les configs IA sont centralisees dans le .env (STT + LLM)

---

### [M010] - Gestion fine des erreurs backend sur le frontend
- **Date** : 2026-02-10
- **Type** : IMPROVEMENT
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Les exceptions metier du backend (ex: generation PDF sur un etat des lieux au mauvais statut) n'etaient pas correctement affichees sur le frontend
  - Le frontend affichait un message generique au lieu du message d'erreur explicite renvoye par le backend
  - Mise en place d'un filtre d'exceptions global sur le backend et propagation des messages d'erreur sur l'ensemble du frontend
- **Fichiers crees** :
  - `apps/inventory-service/src/presentation/filters/domain-exception.filter.ts` - Filtre global DomainException (EntityNotFound → 404, InvalidOperation → 409, Validation → 400)
- **Fichiers modifies** :
  - Backend :
    - `apps/inventory-service/src/main.ts` - Enregistrement du DomainExceptionFilter globalement
  - Frontend :
    - `frontends/inventory-app/src/core/api/client.ts` - Ajout interface `ApiError`, fonction `getErrorMessage()`, preservation statusCode/code dans intercepteur
    - `frontends/inventory-app/src/features/inspections/components/PdfActions.tsx` - Toast avec message d'erreur reel + toast succes
    - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx` - Toast erreur sur handleComplete, handleAddRoom, handleUploadPhoto
    - `frontends/inventory-app/src/pages/AttentionPointReviewPage.tsx` - Toast erreur sur handleTextReview, handleAudioReview
    - `frontends/inventory-app/src/pages/PropertiesPage.tsx` - Toast erreur sur handleCreateProperty
    - `frontends/inventory-app/src/pages/PropertyDetailPage.tsx` - Toast erreur sur handleDelete
    - `frontends/inventory-app/src/pages/InspectionFormPage.tsx` - Toast erreur sur handleSubmit
    - `frontends/inventory-app/src/features/attention-points/components/CreateAttentionPointDialog.tsx` - Toast erreur au lieu de console.error
- **Solution implementee** :
  - Backend : filtre d'exception global qui mappe les DomainException vers les codes HTTP adequats avec message explicite
  - Frontend : intercepteur Axios preserve le code et message d'erreur backend, utilitaire `getErrorMessage()` extrait le message, toast notifications sur toutes les mutations

---

### [M011] - Corrections audio frontend (enregistrement et lecture)
- **Date** : 2026-02-10
- **Type** : BUG
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - L'enregistrement audio ne fonctionnait pas correctement (absence de son a la lecture, silence non detecte)
  - Audit complet des services audio frontend revelant 7 anomalies critiques :
    1. Race condition : `releaseResources()` appele de facon synchrone apres `mediaRecorder.stop()`, tuant le stream avant que les evenements asynchrones `ondataavailable`/`onstop` ne se declenchent
    2. Absence de handler `onerror` sur le MediaRecorder (erreurs silencieuses)
    3. URL blob recree a chaque render (instabilite de la lecture `<audio>`)
    4. Aucune detection de micro silencieux (pas de retour utilisateur)
    5. Header `Content-Type: multipart/form-data` defini manuellement (casse le boundary multipart)
    6. Nom de fichier audio hardcode `.webm` quel que soit le codec reel
    7. `inspectionId` hardcode a `'current-inspection'` dans ReviewForm
- **Fichiers modifies** :
  - `frontends/inventory-app/src/features/attention-points/hooks/useAudioRecorder.ts`
    - Chaine de fallback MIME type robuste (`audio/webm;codecs=opus` → `audio/webm` → `audio/ogg;codecs=opus` → `audio/mp4;codecs=aac`)
    - Export `getFileExtension()` pour extension dynamique
    - Ajout `audioLevel` state (metering temps reel via AnalyserNode)
    - Ajout `onerror` handler sur MediaRecorder
    - Verification piste audio active apres `getUserMedia`
    - Messages d'erreur specifiques (NotAllowedError, NotFoundError)
    - Resources liberees dans `onstop` handler (plus de race condition)
  - `frontends/inventory-app/src/features/attention-points/components/AudioReviewInput.tsx`
    - Consommation `audioLevel` pour detection micro silencieux (avertissement apres 3s)
    - Affichage taille du fichier audio en Ko
    - URL blob stabilise via `useMemo` + cleanup `useEffect`
  - `frontends/inventory-app/src/features/attention-points/components/ReviewForm.tsx`
    - Prop `inspectionId` au lieu du placeholder hardcode
    - Extension fichier dynamique via `getFileExtension()`
    - Validation `audioBlob.size > 0`
  - `frontends/inventory-app/src/pages/AttentionPointReviewPage.tsx`
    - Chargement des inspections de la propriete
    - Selection automatique de l'inspection IN_PROGRESS la plus recente
    - Passage de `inspectionId` au `ReviewForm`
  - `frontends/inventory-app/src/features/attention-points/api/attention-points.api.ts`
    - Suppression du header `Content-Type: multipart/form-data` (Axios gere automatiquement le boundary pour FormData)
  - `frontends/inventory-app/src/features/inspections/api/inspections.api.ts`
    - Idem : suppression du header `Content-Type: multipart/form-data` sur uploadPhoto
  - `frontends/inventory-app/src/features/attention-points/hooks/useCreateAttentionPointWithPhotos.ts`
    - Extension fichier dynamique via `getFileExtension()`
    - Validation `audioBlob.size > 0`
- **Autre correction liee** :
  - `frontends/inventory-app/src/shared/components/layout/Layout.tsx` - Ajout `useConfig()` pour charger la config au demarrage (le mode whisper n'etait pas active)

---

### [M012] - Navigation depuis la page Biens vers les Etats des lieux
- **Date** : 2026-02-11
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Basse
- **Description** :
  - Permettre de cliquer sur une carte d'etat des lieux dans la page de detail d'un bien pour naviguer vers la page de detail de cet etat des lieux
  - L'infrastructure etait deja en place (prop `onInspectionClick` sur `InspectionList`, style `cursor-pointer` conditionnel sur `InspectionCard`)
  - Il manquait uniquement le passage du handler dans `PropertyDetailPage`
- **Fichiers modifies** :
  - `frontends/inventory-app/src/pages/PropertyDetailPage.tsx` - Ajout du handler `onInspectionClick` sur `<InspectionList>` avec navigation vers `/inspections/:id`
- **Solution implementee** :
  - Passage de `onInspectionClick={(inspection) => navigate(`/inspections/${inspection.id}`)}` au composant `InspectionList`
  - Les cartes d'inspection affichent maintenant un curseur pointer et un effet hover
  - Le clic sur une carte redirige vers `/inspections/:id`

---

### [M013] - Configuration des pieces par bien + auto-creation dans les etats des lieux
- **Date** : 2026-02-11
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Definir la composition des pieces d'un bien a la creation (types + quantites via RoomPicker)
  - Visualiser cette composition sur la page de detail du bien avec des icones MDI
  - Auto-creer les pieces lors de la creation d'un etat des lieux (depuis roomConfigs du bien)
  - Afficher les icones de type de piece dans RoomCard et AttentionPointCard (reverse-lookup nom → type)
  - 10 types de pieces : Cuisine, Salon, Salle a manger, Chambre, Bureau, Salle de bain, Salle de douche, Toilettes, Salle de bain avec WC, Balcon / Terrasse
- **Fichiers crees** :
  - `libs/shared-kernel/src/enums/room-type.enum.ts` - Enum RoomType (10 valeurs)
  - `frontends/inventory-app/src/shared/constants/room-types.ts` - ROOM_TYPE_CONFIGS et ROOM_TYPE_MAP avec icones react-icons/md
  - `frontends/inventory-app/src/shared/utils/room-type-from-name.ts` - Utilitaire getRoomTypeFromName (reverse-lookup nom → type)
  - `frontends/inventory-app/src/features/properties/components/RoomPicker.tsx` - Grille interactive de selection des pieces avec compteurs
- **Fichiers modifies** :
  - Backend :
    - `libs/shared-kernel/src/enums/index.ts` - Export RoomType
    - `apps/inventory-service/src/domain/repositories/property.repository.interface.ts` - Ajout RoomConfig interface et roomConfigs a Property
    - `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/properties.schema.ts` - Colonne JSONB room_configs
    - `apps/inventory-service/src/infrastructure/persistence/repositories/property.repository.ts` - Mapping roomConfigs toDomain/toPersistence
    - `apps/inventory-service/src/presentation/dtos/property.dto.ts` - RoomConfigDto + roomConfigs dans Create/Update/ResponseDto
    - `apps/inventory-service/src/presentation/controllers/properties.controller.ts` - roomConfigs dans create/update/toResponseDto
    - `apps/inventory-service/src/application/commands/create-inspection/create-inspection.handler.ts` - Auto-creation des pieces depuis roomConfigs
  - Frontend :
    - `frontends/inventory-app/src/shared/types/enums.ts` - Miroir enum RoomType
    - `frontends/inventory-app/src/shared/types/property.types.ts` - RoomConfig interface + roomConfigs dans Property/CreatePropertyInput/UpdatePropertyInput
    - `frontends/inventory-app/src/features/properties/components/PropertyForm.tsx` - Integration RoomPicker dans accordeon
    - `frontends/inventory-app/src/features/properties/components/index.ts` - Export RoomPicker
    - `frontends/inventory-app/src/pages/PropertyDetailPage.tsx` - Card pieces du bien avec icones MDI
    - `frontends/inventory-app/src/features/inspections/components/RoomCard.tsx` - Icone MDI a cote du nom de piece
    - `frontends/inventory-app/src/features/attention-points/components/AttentionPointCard.tsx` - Icone MDI (fallback DoorOpen)
    - `frontends/inventory-app/src/features/properties/components/PropertyCard.tsx` - Badge nombre de pieces
- **Dependances ajoutees** :
  - `react-icons` (frontend) - Icones Material Design (MdKitchen, MdWeekend, etc.)
- **Solution implementee** :
  - Backend : colonne JSONB `room_configs` sur la table properties, validation via class-validator/class-transformer
  - Auto-creation : le handler CreateInspection itere sur roomConfigs du bien et appelle addRoom pour chaque piece (avec numerotation si count > 1)
  - Frontend : RoomPicker = grille de boutons cliquables (selectionne/incremente, pastille X pour decrementer)
  - Reverse-lookup : getRoomTypeFromName compare le nom de piece aux labels connus pour determiner le type et afficher l'icone correspondante
- **Notes** :
  - Necessite `npx drizzle-kit push` pour ajouter la colonne JSONB en base
  - Les biens existants ont roomConfigs = [] (valeur par defaut)
  - Les pieces sont nommees en francais (ex: "Chambre 1", "Chambre 2" si count=2)

---

### [M014] - Suppression du statut DRAFT dans le cycle de vie des inspections
- **Date** : 2026-02-12
- **Type** : REFACTOR
- **Statut** : TERMINE
- **Priorite** : Moyenne
- **Description** :
  - Le statut DRAFT (Brouillon) n'apportait aucune valeur : la methode `start()` du domain aggregate n'etait pas exposee via l'API, donc on ne pouvait jamais transitionner de DRAFT a IN_PROGRESS
  - Certaines actions (creer un point d'attention, reviewer) necessitaient IN_PROGRESS, rendant les inspections DRAFT fonctionnellement limitees
  - Simplification : une inspection creee est directement **EN COURS**
  - Nouveau cycle : **IN_PROGRESS → COMPLETED → SIGNED**
- **Fichiers modifies** :
  - `libs/shared-kernel/src/enums/inspection-status.enum.ts` - Suppression `DRAFT = 'DRAFT'`
  - `apps/inventory-service/src/domain/aggregates/inventory-inspection.aggregate.ts` - `create()` initialise en IN_PROGRESS, suppression methode `start()`, simplification `ensureEditable()`
  - `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/inspections.schema.ts` - Default `'IN_PROGRESS'`
  - `apps/inventory-service/src/infrastructure/services/pdf/pdf-template.ts` - Suppression label et CSS pour DRAFT
  - `apps/inventory-service/scripts/seed.ts` - Suppression de DRAFT des statuts generes
  - `frontends/inventory-app/src/shared/types/enums.ts` - Suppression `DRAFT = 'DRAFT'`
  - `frontends/inventory-app/src/features/inspections/components/InspectionStatusBadge.tsx` - Suppression config DRAFT
  - `frontends/inventory-app/src/features/inspections/components/InspectionFilters.tsx` - Suppression filtre "Brouillon"
  - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx` - Simplification `canEdit` = IN_PROGRESS uniquement, fusion avec `canCreateAttentionPoint`
- **Migration donnees** :
  - SQL : `UPDATE inspections SET status = 'IN_PROGRESS' WHERE status = 'DRAFT'`
  - `npx drizzle-kit push` pour mettre a jour le default en base
- **Notes** :
  - Les inspections existantes en DRAFT doivent etre migrees via SQL avant deploiement

---

### [M015] - Description audio des pieces (Room Audio Description)
- **Date** : 2026-02-12
- **Type** : FEATURE
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Ajout d'une fonctionnalite de description audio libre pour chaque piece
  - Le gestionnaire enregistre un audio, transcrit via Whisper, reformule par LLM
  - Les deux versions (brute et amelioree) sont stockees et consultables
  - Section "Descriptions audio" visible sur la page Points d'attention
  - Bouton "Description audio de la piece" sur les RoomCards (uniquement en mode Whisper)
  - Architecture future-proof pour parsing par agent IA
- **Fichiers crees** :
  - Backend :
    - `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/room-descriptions.schema.ts` - Table Drizzle avec FK inspections + rooms
    - `apps/inventory-service/src/domain/identifiers/room-description.id.ts` - Identifiant UUID
    - `apps/inventory-service/src/domain/entities/room-description.entity.ts` - Entite standalone DDD
    - `apps/inventory-service/src/domain/repositories/room-description.repository.interface.ts` - Interface repository
    - `apps/inventory-service/src/domain/exceptions/room-description-not-found.exception.ts` - Exception metier
    - `apps/inventory-service/src/infrastructure/persistence/repositories/room-description.repository.ts` - Implementation Drizzle (join inspections pour findByPropertyId)
    - `apps/inventory-service/src/application/commands/create-room-description/` - Command + Handler (STT + LLM pipeline)
    - `apps/inventory-service/src/application/commands/update-room-description/` - Command + Handler
    - `apps/inventory-service/src/application/commands/delete-room-description/` - Command + Handler
    - `apps/inventory-service/src/application/queries/get-room-descriptions/` - 2 Query Handlers (by inspection, by property)
    - `apps/inventory-service/src/presentation/dtos/room-description.dto.ts` - DTOs request/response
    - `apps/inventory-service/src/presentation/controllers/room-descriptions.controller.ts` - REST controller (POST multipart, GET, PATCH, DELETE)
  - Frontend :
    - `frontends/inventory-app/src/shared/types/room-description.types.ts` - Types TypeScript
    - `frontends/inventory-app/src/features/room-descriptions/api/room-descriptions.api.ts` - API client (FormData sans Content-Type manuel)
    - `frontends/inventory-app/src/features/room-descriptions/hooks/useRoomDescriptions.ts` - Query hooks + cache key factory
    - `frontends/inventory-app/src/features/room-descriptions/hooks/useRoomDescriptionMutations.ts` - Mutation hooks (create, update, delete)
    - `frontends/inventory-app/src/features/room-descriptions/components/AudioDescriptionDialog.tsx` - Modale enregistrement audio
    - `frontends/inventory-app/src/features/room-descriptions/components/RoomDescriptionCard.tsx` - Card apercu
    - `frontends/inventory-app/src/features/room-descriptions/components/RoomDescriptionDetail.tsx` - Modale detail (2 colonnes, editable)
    - `frontends/inventory-app/src/features/room-descriptions/components/RoomDescriptionsList.tsx` - Liste filtrable
    - Barrels : `components/index.ts`, `hooks/index.ts`, `index.ts`
- **Fichiers modifies** :
  - Backend :
    - `apps/inventory-service/src/infrastructure/persistence/drizzle/schema/index.ts` - Export schema
    - `apps/inventory-service/src/domain/identifiers/index.ts` - Export RoomDescriptionId
    - `apps/inventory-service/src/domain/entities/index.ts` - Export RoomDescription
    - `apps/inventory-service/src/domain/repositories/index.ts` - Export repository interface + token
    - `apps/inventory-service/src/domain/exceptions/index.ts` - Export exception
    - `apps/inventory-service/src/infrastructure/persistence/repositories/repositories.module.ts` - Provider registration
    - `apps/inventory-service/src/application/commands/index.ts` - 3 new exports
    - `apps/inventory-service/src/application/queries/index.ts` - 1 new export
    - `apps/inventory-service/src/application/application.module.ts` - 5 new handlers
    - `apps/inventory-service/src/presentation/dtos/index.ts` - Export DTOs
    - `apps/inventory-service/src/presentation/controllers/index.ts` - Export controller
    - `apps/inventory-service/src/presentation/presentation.module.ts` - Register controller
  - Frontend :
    - `frontends/inventory-app/src/shared/types/index.ts` - Export room-description types
    - `frontends/inventory-app/src/features/inspections/components/RoomCard.tsx` - +prop `onStartAudioDescription`, +bouton Mic
    - `frontends/inventory-app/src/features/inspections/components/RoomList.tsx` - +prop `onStartAudioDescription`, passthrough
    - `frontends/inventory-app/src/pages/InspectionDetailPage.tsx` - +state audioDescriptionRoom, +AudioDescriptionDialog, conditionnel whisper
    - `frontends/inventory-app/src/pages/AttentionPointsPage.tsx` - +section RoomDescriptionsList
- **Architecture** :
  - `RoomDescription` est une entite standalone (pas dans l'aggregate InventoryInspection)
  - Cycle CRUD independant, requete cross-inspection possible (par propriete)
  - Reutilise useAudioRecorder, AudioWaveform, getFileExtension depuis attention-points
  - Pipeline : audio → STT (Whisper) → LLM reformulation (try/catch) → save
- **Notes** :
  - Necessite `npx drizzle-kit push` pour creer la table `room_descriptions`
  - Le bouton n'apparait que si `speechToTextMode === 'whisper'`
  - Future-proofing : l'architecture prevoit qu'un agent IA puisse parser les transcriptions

---

### [M021] - Amelioration du matching IA elements : rapprochement elargi par nature
- **Date** : 2026-03-09
- **Type** : IMPROVEMENT
- **Statut** : TERMINE
- **Priorite** : Haute
- **Description** :
  - Elargir le matching entre candidats IA et elements existants : passer de `natureCode + typeCode` a `natureCode` seul
  - Un candidat IA peut correspondre a plusieurs elements existants de meme nature
  - L'utilisateur choisit quel element existant fusionner via une interface de selection
- **Fichiers modifies** :
  - Frontend :
    - `frontends/inventory-app/src/features/room-detail/components/ReviewElementsModal.tsx`
      - `ConflictPair.existing` → `ConflictPair.matchingExisting: ExistingElementSummary[]`
      - `ConflictResolution.existingId` → `ConflictResolution.selectedExistingId: string | null`
      - Matching : `find(natureCode+typeCode)` → `filter(natureCode only)` avec tri types exacts en premier
      - UI multi-match : cards radio-button pour selection, badge "exact" pour correspondances de type
      - Bouton fusion desactive tant qu'aucun element existant n'est selectionne
- **Solution implementee** :
  - Matching elargi au niveau nature : tout element existant partageant le meme `natureCode` qu'un candidat IA est propose en correspondance
  - Tri intelligent : les correspondances exactes (`natureCode` + `typeCode`) apparaissent en premier
  - Interface de selection : si plusieurs correspondances, l'utilisateur choisit via des cards cliquables quel element fusionner
  - Validation : la resolution "merge" requiert qu'un `selectedExistingId` soit defini
- **Notes** :
  - Modification frontend uniquement, aucun changement backend
  - Le rapprochement est plus tolerant : "Mur" dans l'audio matche "Mur peint", "Mur tapisse", etc.

---

## Historique des Modifications

<!-- Les modifications terminees seront listees ici avec leur date de completion -->

### Terminees

- **[M001]** - Header chevauche les boutons des composants (2026-02-05)
- **[M002]** - Creation de points d'attention depuis l'ecran Etats des lieux (2026-02-05)
- **[M003]** - Erreur 500 lors de la creation d'un point d'attention (2026-02-05)
- **[M004]** - Reactivite frontend apres operations CRUD (2026-02-06)
- **[M005]** - Navigation depuis les cartes de pieces vers les points d'attention (2026-02-06)
- **[M006]** - Separation photos 360 et photos des points d'attention (2026-02-06)
- **[M007]** - Filtre par piece sur la page Points d'attention (2026-02-06)
- **[M008]** - Images sample pour le seed de donnees (2026-02-06)
- **[M009]** - Agent IA de reformulation de texte (2026-02-10)
- **[M010]** - Gestion fine des erreurs backend sur le frontend (2026-02-10)
- **[M011]** - Corrections audio frontend (2026-02-10)
- **[M012]** - Navigation depuis la page Biens vers les Etats des lieux (2026-02-11)
- **[M013]** - Configuration des pieces par bien + auto-creation dans les etats des lieux (2026-02-11)
- **[M014]** - Suppression du statut DRAFT dans le cycle de vie des inspections (2026-02-12)
- **[M015]** - Description audio des pieces (Room Audio Description) (2026-02-12)
- **[M020]** - Refonte PDF etat des lieux conforme loi 89-462 (2026-03-08)
- **[M021]** - Amelioration du matching IA elements : rapprochement elargi par nature (2026-03-09)

---

## Index par Type

### Bugs
- **[M001]** - Header chevauche les boutons des composants - TERMINE
- **[M003]** - Erreur 500 lors de la creation d'un point d'attention - TERMINE
- **[M011]** - Corrections audio frontend (enregistrement et lecture) - TERMINE

### Features
- **[M002]** - Creation de points d'attention depuis l'ecran Etats des lieux - TERMINE
- **[M005]** - Navigation depuis les cartes de pieces vers les points d'attention - TERMINE
- **[M007]** - Filtre par piece sur la page Points d'attention - TERMINE
- **[M009]** - Agent IA de reformulation de texte - TERMINE
- **[M012]** - Navigation depuis la page Biens vers les Etats des lieux - TERMINE
- **[M013]** - Configuration des pieces par bien + auto-creation dans les etats des lieux - TERMINE
- **[M015]** - Description audio des pieces (Room Audio Description) - TERMINE
- **[M020]** - Refonte PDF etat des lieux conforme loi 89-462 - TERMINE

### Improvements
- **[M021]** - Amelioration du matching IA elements : rapprochement elargi par nature - TERMINE

### Refactors
- **[M014]** - Suppression du statut DRAFT dans le cycle de vie des inspections - TERMINE

### Improvements
- **[M004]** - Reactivite frontend apres operations CRUD - TERMINE
- **[M008]** - Images sample pour le seed de donnees - TERMINE
- **[M010]** - Gestion fine des erreurs backend sur le frontend - TERMINE

### UI/UX
- **[M006]** - Separation photos 360 et photos des points d'attention - TERMINE

---

## Notes de Session

### Session du 2026-02-05
- Reprise du projet apres completion des phases 1-9
- Creation du guide d'activation Whisper (`WHISPER_ACTIVATION_GUIDE.md`)
- Creation de ce fichier de suivi des modifications
- **[M001]** Correction du header qui chevauchait les boutons
- **[M002]** Ajout de la creation de points d'attention depuis l'ecran Etats des lieux
- **[M003]** Correction erreur 500 - inspectionId manquant dans PointReview

### Session du 2026-02-06
- **[M004]** Amelioration de la reactivite frontend (invalidation queries React Query)
- **[M005]** Navigation cartes de pieces vers points d'attention
- **[M006]** Separation et affichage correct des photos (360 vs point d'attention)
- **[M007]** Filtre par piece sur la page Points d'attention
- **[M008]** Images sample et amelioration du script db:seed

### Session du 2026-02-10
- **[M009]** Agent IA de reformulation de texte (multi-provider : OpenAI, Anthropic, Gemini)
- **[M010]** Gestion fine des erreurs backend sur le frontend (DomainExceptionFilter + toast notifications)
- **[M011]** Corrections audio frontend : race condition, detection micro silencieux, Content-Type multipart, inspectionId dynamique

---

### Session du 2026-02-11
- **[M012]** Navigation depuis la page Biens vers les Etats des lieux (passage du handler `onInspectionClick` dans `PropertyDetailPage`)
- **[M013]** Configuration des pieces par bien + auto-creation dans les etats des lieux (RoomPicker, icones MDI, auto-creation rooms)

### Session du 2026-02-12
- **[M014]** Suppression du statut DRAFT : simplification du cycle de vie des inspections (IN_PROGRESS → COMPLETED → SIGNED)
- **[M015]** Description audio des pieces : enregistrement audio libre par piece, transcription STT + reformulation LLM, consultation/edition sur page Points d'attention

### Session du 2026-03-08
- **[M020]** Refonte PDF etat des lieux : structure professionnelle conforme loi 89-462
  - Page de garde : en-tete 3 colonnes (logo/titre legal/encart agence), infos locataire, proprietaire, bien, energie, cles
  - Pages pieces : resume IA + elements groupes par nature/type (sans photos)
  - Page signatures : mentions legales obligatoires + 2 encarts (locataire/mandataire) avec "Fait a" et "Signature"
  - Annexes photos : photos d'elements legendees, sans photos 360
  - Bouton PDF visible uniquement si statut COMPLETED ou SIGNED
  - Ajout champs tenantFirstName/tenantLastName sur inspection
  - Infos agence via variables d'environnement
  - Suppression complete de l'option includePhotos

### Session du 2026-03-09
- **[M021]** Amelioration du matching IA elements : rapprochement elargi par nature
  - Matching sur `natureCode` seul au lieu de `natureCode + typeCode`
  - Support multi-match : un candidat IA peut correspondre a plusieurs elements existants de meme nature
  - Interface de selection : cards radio-button pour choisir l'element existant a fusionner
  - Badge "exact" pour les correspondances exactes de type
  - Tri des correspondances : types exacts en premier
  - Bouton fusion desactive tant qu'aucun element existant n'est selectionne

---

*Derniere mise a jour : 2026-03-09*
