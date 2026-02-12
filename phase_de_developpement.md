 ---
  Plan d'Implémentation - SaaS État des Lieux

  Phase 1 : Setup Infrastructure

  1. Initialiser le monorepo NX
    - Créer la structure apps/, frontends/, libs/
    - Configurer TypeScript, ESLint, Prettier
  2. Docker Compose
    - PostgreSQL (port 5432)
    - MinIO (ports 9000/9001)
    - Fichier .env avec variables requises
  3. Créer les bibliothèques partagées
    - libs/shared-kernel : Value Objects, types communs
    - libs/ddd-building-blocks : classes de base (Entity, AggregateRoot, DomainEvent)

  ---
  Phase 2 : Backend NestJS - Fondations

  4. Scaffolding NestJS
    - Créer apps/inventory-service
    - Configurer les modules : ConfigModule, @nestjs/cqrs
    - Structure DDD : domain/, application/, infrastructure/, presentation/
  5. Drizzle ORM + Schéma DB
    - Configurer drizzle.config.ts
    - Créer les tables : properties, inspections, rooms, photos360, attentionPoints, pointReviews
    - Générer les migrations initiales
  6. Domain Layer
    - Aggregates : InventoryInspection
    - Entities : AttentionPoint, Room
    - Value Objects : PropertyAddress, Photo360Metadata, VoiceNote, PointStatus
    - Domain Events : InspectionCreatedEvent, PointReviewedEvent, InspectionCompletedEvent

  ---
  Phase 3 : Backend - Services Infrastructure

  7. Speech-to-Text Service
    - Interface ISpeechToTextService
    - MockSpeechToTextService (passthrough texte)
    - WhisperSpeechToTextService (OpenAI API)
    - Factory pattern avec injection selon config
  8. Storage Service (S3/MinIO)
    - S3StorageService : upload, download, génération URL signées
    - Validation MIME types (images 360°)
    - Gestion thumbnails (optionnel)
  9. Repositories Drizzle
    - PropertyRepository
    - InspectionRepository
    - AttentionPointRepository
    - Mapping domain ↔ Drizzle schema

  ---
  Phase 4 : Backend - Application Layer (CQRS)

  10. Commands + Handlers
    - CreateInspectionCommand
    - AddRoomCommand
    - Upload360PhotoCommand
    - ReviewAttentionPointCommand (gère mock/whisper)
    - CompleteInspectionCommand
  11. Queries + Handlers
    - GetInspectionWithHistoryQuery
    - GetPropertyInspectionsQuery
    - GetAttentionPointHistoryQuery

  ---
  Phase 5 : Backend - API REST

  12. Controllers
    - PropertiesController : CRUD biens
    - InspectionsController : CRUD + workflow états des lieux
    - AttentionPointsController : révision points
    - ConfigController : /api/config (mode speech-to-text)
  13. DTOs + Validation
    - DTOs avec class-validator
    - Gestion multipart (Multer) pour audio/photos
  14. Swagger/OpenAPI
    - Documentation auto-générée

  ---
  Phase 6 : Frontend React - Fondations

  15. Scaffolding Vite + React
    - Créer frontends/inventory-app
    - Configurer Tailwind CSS + shadcn/ui
    - Zustand + TanStack Query
  16. Architecture features
    - features/properties/
    - features/inspections/
    - features/attention-points/
    - Services API + hooks React Query
  17. Composants UI de base
    - Layout responsive (mobile-first)
    - Navigation
    - Composants formulaires

  ---
  Phase 7 : Frontend - Écrans Métier

  18. Liste états des lieux
    - Tableau avec filtres (bien, agent, période)
    - Bouton création
  19. Création/Édition inspection
    - Sélection bien
    - Type entrée/sortie
    - Liste pièces avec capture 360°
  20. Révision points d'attention
    - Mode mock : textarea
    - Mode whisper : MediaRecorder + waveform
    - Sélection statut (stable/amélioré/dégradé/clos)
    - Historique expandable
  21. Viewer Photo 360°
    - Intégration Pannellum ou Photo-Sphere-Viewer

  ---
  Phase 8 : Génération PDF

  22. Service PDF Backend
    - Template HTML professionnel
    - Puppeteer (HTML → PDF)
    - Intégration photos 360° (thumbnails)
  23. Écran prévisualisation Frontend
    - Iframe/modal preview
    - Téléchargement PDF

  ---
  Phase 9 : Finalisation

  24. Intégration complète
    - Génération/récupération de fake datas pour le test
    - Populer la base de données avec de faux cas fonctionnels
    - Tests manuels du workflow complet
    - Corrections bugs
    - Polissage UI
  25. Documentation
    - README setup
    - Collection Postman/Bruno
    - Guide switch mock ↔ whisper

  ---
  Ordre de priorité recommandé
  ┌──────────┬──────────┬────────────────────────────────────────┐
  │ Priorité │  Phases  │             Justification              │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Haute    │ 1-2-3    │ Fondations indispensables              │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Haute    │ 4-5-6    │ Backend fonctionnel minimal            │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Moyenne  │ 7-8-9    │ Services métier critiques              │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Moyenne  │ 10-11-12 │ API utilisable                         │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Standard │ 15-16-17 │ Frontend de base                       │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Standard │ 18-19-20 │ Écrans métier                          │
  ├──────────┼──────────┼────────────────────────────────────────┤
  │ Basse    │ 22-23    │ PDF (peut être simplifié initialement) │
  └──────────┴──────────┴────────────────────────────────────────┘
  ---