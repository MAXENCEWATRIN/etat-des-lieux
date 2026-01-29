# POC Etat des Lieux - UPlace

Proof of Concept pour une application SaaS de gestion des etats des lieux immobiliers.

## Architecture

```
poc-etat-des-lieux-uplace/
  apps/
    inventory-service/     # Backend NestJS avec architecture DDD
  frontends/
    inventory-app/         # Frontend React avec Vite
  libs/
    shared-kernel/         # Types partages et Value Objects
    ddd-building-blocks/   # Classes de base DDD
```

## Prerequis

- Node.js 20+
- Docker et Docker Compose
- npm 10+

## Installation

```bash
# Cloner le projet
git clone <repository>
cd poc-etat-des-lieux-uplace

# Installer les dependances
npm install
```

## Configuration

Copier le fichier `.env` a la racine du projet :

```env
# Database
DATABASE_URL=postgresql://inventory:inventory_secret@localhost:5432/inventory_poc

# Speech-to-Text Mode
SPEECH_TO_TEXT_PROVIDER=mock  # ou 'whisper' pour utiliser OpenAI

# OpenAI (requis si SPEECH_TO_TEXT_PROVIDER=whisper)
OPENAI_API_KEY=sk-your-api-key

# S3/MinIO Storage
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=inventory-photos
```

## Demarrage

### 1. Lancer les services Docker

```bash
docker-compose up -d
```

Cela demarre :
- PostgreSQL sur le port 5432
- MinIO (S3) sur les ports 9000/9001

### 2. Initialiser la base de donnees

```bash
# Appliquer les migrations
cd apps/inventory-service
npm run db:push

# Peupler avec des donnees de test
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

## API Documentation

La documentation Swagger est disponible sur http://localhost:3000/api

### Endpoints principaux

#### Properties (Biens)
- `GET /properties` - Liste des biens
- `POST /properties` - Creer un bien
- `GET /properties/:id` - Detail d'un bien
- `PUT /properties/:id` - Modifier un bien
- `DELETE /properties/:id` - Supprimer un bien

#### Inspections (Etats des lieux)
- `GET /inspections/property/:propertyId` - Liste des inspections d'un bien
- `POST /inspections` - Creer une inspection
- `GET /inspections/:id` - Detail d'une inspection
- `POST /inspections/:id/rooms` - Ajouter une piece
- `POST /inspections/:id/rooms/:roomId/photos` - Uploader une photo 360
- `POST /inspections/:id/complete` - Terminer l'inspection
- `POST /inspections/:id/generate-pdf` - Generer le rapport PDF

#### Attention Points (Points d'attention)
- `GET /attention-points/property/:propertyId` - Points d'un bien
- `GET /attention-points/:id` - Detail d'un point
- `POST /attention-points/:id/review` - Reviser un point (mode texte)
- `POST /attention-points/:id/review/audio` - Reviser un point (mode audio)

#### Configuration
- `GET /config` - Configuration du systeme (mode speech-to-text)

## Mode Speech-to-Text

L'application supporte deux modes pour la saisie des descriptions :

### Mode Mock (par defaut)
- Saisie texte directe
- Pas de dependance externe
- Ideal pour le developpement

### Mode Whisper
- Enregistrement audio avec visualisation waveform
- Transcription via OpenAI Whisper API
- Necessite une cle API OpenAI

Pour changer de mode :
1. Modifier `SPEECH_TO_TEXT_PROVIDER` dans `.env`
2. Redemarrer le backend

## Structure des donnees

### Property (Bien)
- Adresse complete
- Type (Appartement, Maison, Studio)
- Surface

### Inspection (Etat des lieux)
- Type : ENTRY (entree) ou EXIT (sortie)
- Statut : DRAFT, IN_PROGRESS, COMPLETED, SIGNED
- Pieces avec photos 360

### AttentionPoint (Point d'attention)
- Lie a un bien et une piece
- Categories : DEGRADATION, EQUIPMENT, CLEANLINESS, OTHER
- Statut evolutif : OPEN, STABLE, IMPROVED, WORSENED, CLOSED
- Historique des revisions

## Technologies

### Backend
- NestJS 11
- PostgreSQL + Drizzle ORM
- CQRS avec @nestjs/cqrs
- MinIO/S3 pour le stockage
- Puppeteer pour la generation PDF

### Frontend
- React 18 + TypeScript
- Vite
- TailwindCSS
- TanStack Query
- Zustand
- Photo-Sphere-Viewer pour les photos 360
- Radix UI

## Commandes utiles

```bash
# Backend
cd apps/inventory-service
npm run start:dev         # Developpement
npm run build             # Build production
npm run db:studio         # Interface Drizzle
npm run db:seed           # Peupler la DB

# Frontend
cd frontends/inventory-app
npm run dev               # Developpement
npm run build             # Build production
npm run typecheck         # Verification TypeScript
npm run lint              # Verification ESLint
```

## Troubleshooting

### La base de donnees ne demarre pas
```bash
docker-compose down -v
docker-compose up -d
```

### Erreur de connexion MinIO
Verifier que le bucket existe :
1. Aller sur http://localhost:9001
2. Login : minioadmin / minioadmin
3. Creer le bucket `inventory-photos` si absent

### Le PDF ne se genere pas
Verifier que Puppeteer est installe avec Chromium :
```bash
cd apps/inventory-service
npm rebuild puppeteer
```
