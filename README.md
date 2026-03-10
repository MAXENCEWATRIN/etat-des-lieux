# POC État des Lieux - UPlace

Proof of Concept pour une application SaaS de gestion des états des lieux immobiliers.

## Architecture

```
poc-etat-des-lieux-uplace/
  apps/
    inventory-service/     # Backend NestJS — architecture DDD + CQRS
  frontends/
    inventory-app/         # Frontend React (Vite)
  libs/
    shared-kernel/         # Types partagés et Value Objects
    ddd-building-blocks/   # Classes de base DDD (Entity, AggregateRoot, DomainEvent)
  docs/                    # Documentation complémentaire
  specs/                   # Spécifications
```

## Prérequis

- Node.js 20+
- Docker et Docker Compose
- npm 10+

## Installation

```bash
# Cloner le projet
git clone <repository>
cd poc-etat-des-lieux-uplace

# Installer les dépendances
npm install
```

## Configuration

Copier le fichier `.env.example` en `.env` à la racine du projet :

```bash
cp .env.example .env
```

Variables d'environnement principales :

```env
# Base de données
DATABASE_URL=postgresql://inventory:inventory_secret@localhost:5432/inventory_poc

# Speech-to-Text : 'mock' (saisie texte) ou 'whisper' (OpenAI Whisper API)
SPEECH_TO_TEXT_PROVIDER=mock

# OpenAI (requis si SPEECH_TO_TEXT_PROVIDER=whisper ou LLM activé)
OPENAI_API_KEY=sk-your-api-key

# LLM Reformulation (optionnel)
LLM_ENABLED=false
LLM_PROVIDER=openai

# LLM Agent — mode agentique avec function calling (optionnel)
LLM_AGENT_ENABLED=false
LLM_AGENT_MODEL=gpt-4o-mini

# S3/MinIO Storage
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=inventory-photos
```

## Démarrage

### 1. Lancer les services Docker

```bash
docker-compose up -d
```

Cela démarre :
- **PostgreSQL** sur le port 5432
- **MinIO** (stockage S3) sur les ports 9000 (API) / 9001 (console)
- **minio-init** : création automatique du bucket `inventory-photos`

### 2. Initialiser la base de données

```bash
cd apps/inventory-service

# Appliquer le schéma
npm run db:push

# Peupler avec des données de test
npm run db:seed
```

### 3. Lancer le backend

```bash
cd apps/inventory-service
npm run start:dev
```

Le backend est disponible sur http://localhost:3000

### 4. Lancer le frontend

```bash
cd frontends/inventory-app
npm run dev
```

Le frontend est disponible sur http://localhost:5173

## Documentation API

La documentation Swagger est disponible sur http://localhost:3000/api

### Endpoints principaux

#### Properties (Biens immobiliers)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/properties` | Liste des biens |
| POST | `/api/properties` | Créer un bien |
| GET | `/api/properties/:id` | Détail d'un bien |
| PUT | `/api/properties/:id` | Modifier un bien |
| DELETE | `/api/properties/:id` | Supprimer un bien |
| GET | `/api/properties/:id/furniture/catalog` | Catalogue de meubles |
| GET | `/api/properties/:id/furniture` | Meubles assignés |
| PUT | `/api/properties/:id/furniture` | Enregistrer les meubles |

#### Inspections (États des lieux)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/inspections/property/:propertyId` | Inspections d'un bien |
| POST | `/api/inspections` | Créer une inspection |
| GET | `/api/inspections/:id` | Détail avec rooms et historique |
| GET | `/api/inspections/:id/report` | Rapport structuré |
| POST | `/api/inspections/:id/rooms` | Ajouter une pièce |
| POST | `/api/inspections/:id/rooms/:roomId/photos` | Upload photo 360° |
| POST | `/api/inspections/:id/complete` | Terminer l'inspection |
| POST | `/api/inspections/:id/generate-pdf` | Générer le rapport PDF |

#### Rooms (Workflow pièces)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/inspections/:id/rooms/:roomId` | Détail pièce + segments audio + éléments |
| POST | `/api/inspections/:id/rooms/:roomId/audio-segments` | Enregistrer un segment audio (STT) |
| POST | `/api/inspections/:id/rooms/:roomId/finalize` | Finaliser (consolidation IA) |
| POST | `/api/inspections/:id/rooms/:roomId/cancel-finalize` | Annuler la finalisation |
| POST | `/api/inspections/:id/rooms/:roomId/apply-elements` | Appliquer les éléments détectés |
| POST | `/api/inspections/:id/rooms/:roomId/freeze` | Verrouiller la description |
| GET | `/api/inspections/:id/rooms/:roomId/furniture` | Évaluations meubles |
| PUT | `/api/inspections/:id/rooms/:roomId/furniture/:itemId` | Évaluer un meuble |

#### Elements (Éléments du bien)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/elements/references/natures` | Référentiel natures + types |
| GET | `/api/elements/inspection/:id/room/:roomId` | Éléments d'une pièce |
| POST | `/api/elements` | Créer un élément |
| PATCH | `/api/elements/:id` | Modifier un élément |
| DELETE | `/api/elements/:id` | Supprimer un élément |
| POST | `/api/elements/:id/photos` | Upload photo (max 3) |

#### Signature électronique
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/inspections/:id/signature/send` | Envoyer la demande de signature |
| GET | `/api/inspections/:id/signature/status` | Statut de la signature |
| POST | `/api/inspections/:id/signature/cancel` | Annuler la demande |
| POST | `/api/inspections/:id/signature/resend` | Renvoyer le lien |
| GET | `/api/signatures/:token` | Données de signature (public) |
| POST | `/api/signatures/:token/sign` | Soumettre la signature (public) |

#### Room Descriptions (Descriptions audio)
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/room-descriptions/inspections/:id/rooms/:roomId` | Créer depuis audio |
| GET | `/api/room-descriptions/inspections/:id` | Par inspection |
| GET | `/api/room-descriptions/properties/:id` | Par propriété |
| PATCH | `/api/room-descriptions/:id` | Modifier transcription |
| DELETE | `/api/room-descriptions/:id` | Supprimer |

#### Configuration
| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/config` | Configuration système (mode STT, LLM) |

## Domaines fonctionnels

### Property (Bien immobilier)
- Adresse complète, type (Appartement, Maison, Studio, Loft, Local commercial)
- Surface, informations complémentaires (compteurs, clés, énergie)
- Configuration des pièces (`roomConfigs`)
- Gestion du mobilier (biens meublés)

### Inspection (État des lieux)
- Type : **ENTRY** (entrée) ou **EXIT** (sortie)
- Statut : **IN_PROGRESS** → **COMPLETED** → **SIGNED**
- Pièces avec photos 360°, segments audio, description consolidée par IA
- Génération PDF automatique

### Element (Élément du bien)
- Rattaché à une pièce et une inspection
- Nature (Sol, Mur, Plafond, etc.) + type (Carrelage, Parquet, etc.)
- État : BON, MOYEN, MAUVAIS, TRÈS MAUVAIS
- Photos (max 3 par élément)

### Room (Pièce — workflow)
- Statuts : **OPEN** → **FINALIZED** → **FROZEN**
- Segments audio → transcription STT → consolidation IA → validation

### Signature électronique
- Envoi par email avec lien sécurisé (token)
- Multi-signataires (agent + locataire)
- Modes : à distance ou en présence
- PDF signé sauvegardé et renvoyé

## Technologies

### Backend
- **NestJS 11** — Framework, architecture modulaire
- **PostgreSQL 16** + **Drizzle ORM** — Base de données et ORM
- **@nestjs/cqrs** — Pattern CQRS (Commands + Queries)
- **MinIO / AWS S3** — Stockage photos et documents
- **Puppeteer** — Génération PDF (HTML → PDF)
- **pdf-lib** — Manipulation PDF (signature)
- **Nodemailer** — Envoi d'emails
- **OpenAI** — Whisper (STT) + GPT (reformulation, consolidation)
- **class-validator** — Validation DTOs

### Frontend
- **React 18** + **TypeScript** — UI
- **Vite** — Build tool
- **TailwindCSS** + **shadcn/ui** — Design system
- **TanStack Query** — State management serveur
- **Zustand** — State management client
- **Photo-Sphere-Viewer** — Visualisation photos 360°
- **Radix UI** — Composants accessibles

## Commandes utiles

```bash
# Backend
cd apps/inventory-service
npm run start:dev         # Développement (hot-reload)
npm run build             # Build production
npm run typecheck         # Vérification TypeScript
npm run lint              # Vérification ESLint
npm run db:push           # Appliquer schéma (développement)
npm run db:generate       # Générer les migrations
npm run db:migrate        # Appliquer les migrations
npm run db:studio         # Interface Drizzle Studio
npm run db:seed           # Peupler la base de données

# Frontend
cd frontends/inventory-app
npm run dev               # Développement
npm run build             # Build production
npm run typecheck         # Vérification TypeScript
npm run lint              # Vérification ESLint
```

## Troubleshooting

### La base de données ne démarre pas
```bash
docker-compose down -v
docker-compose up -d
```

### Erreur de connexion MinIO
Vérifier que le bucket existe :
1. Aller sur http://localhost:9001
2. Login : minioadmin / minioadmin
3. Le bucket `inventory-photos` devrait être créé automatiquement par `minio-init`

### Le PDF ne se génère pas
Vérifier que Puppeteer est installé avec Chromium :
```bash
cd apps/inventory-service
npm rebuild puppeteer
```

### Le frontend affiche le mode texte au lieu de l'enregistrement audio
1. Vérifier que `SPEECH_TO_TEXT_PROVIDER=whisper` dans `.env`
2. Redémarrer le backend
3. Rafraîchir le frontend (F5)
4. Vérifier via `GET /api/config` que `speechToTextMode` vaut `"whisper"`
