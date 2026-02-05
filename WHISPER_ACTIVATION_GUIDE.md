# Guide d'Activation du Mode Whisper (Speech-to-Text)

Ce guide explique comment activer et configurer le mode Whisper (OpenAI) pour la transcription vocale dans l'application.

---

## Table des Matieres

1. [Prerequis](#prerequis)
2. [Configuration Backend](#configuration-backend)
3. [Redemarrage des Services](#redemarrage-des-services)
4. [Verification de la Configuration](#verification-de-la-configuration)
5. [Comportement Frontend](#comportement-frontend)
6. [Specifications Techniques](#specifications-techniques)
7. [Tarification OpenAI](#tarification-openai)
8. [Troubleshooting](#troubleshooting)
9. [Retour au Mode Mock](#retour-au-mode-mock)

---

## Prerequis

### 1. Compte OpenAI

- Creer un compte sur [platform.openai.com](https://platform.openai.com)
- Ajouter une methode de paiement (Whisper est un service payant)

### 2. Cle API OpenAI

1. Aller sur [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Cliquer sur **"Create new secret key"**
3. Donner un nom a la cle (ex: `inventory-poc-whisper`)
4. Copier la cle generee (format: `sk-...`)

> **Important**: La cle n'est affichee qu'une seule fois. Conservez-la en securite.

---

## Configuration Backend

### Etape 1 : Modifier le fichier `.env`

Ouvrir le fichier `.env` a la racine du projet et modifier les variables suivantes :

```env
# Speech-to-Text Mode
# Changer 'mock' en 'whisper'
SPEECH_TO_TEXT_PROVIDER=whisper

# OpenAI API Key (OBLIGATOIRE en mode whisper)
OPENAI_API_KEY=sk-votre-cle-api-ici
```

### Etape 2 : Verifier le fichier `.env` du service (optionnel)

Si vous utilisez un fichier `.env` specifique dans `apps/inventory-service/.env`, assurez-vous qu'il contient les memes valeurs ou qu'il herite de la configuration racine.

### Configuration Complete Exemple

```env
# ===========================================
# Configuration pour Mode Whisper
# ===========================================

# Database
POSTGRES_USER=inventory
POSTGRES_PASSWORD=inventory_secret
POSTGRES_DB=inventory_poc
DATABASE_URL=postgresql://inventory:inventory_secret@localhost:5432/inventory_poc

# Speech-to-Text Mode - WHISPER ACTIVE
SPEECH_TO_TEXT_PROVIDER=whisper

# OpenAI API Key - OBLIGATOIRE
OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# LLM Reformulation (optionnel)
LLM_ENABLED=false
LLM_PROVIDER=openai

# S3/MinIO Storage
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET_NAME=inventory-photos

# Application
PORT=3000
NODE_ENV=development
```

---

## Redemarrage des Services

Apres modification du fichier `.env`, redemarrer le backend :

### Option 1 : Avec Docker Compose

```bash
docker-compose down
docker-compose up -d
```

### Option 2 : En mode developpement local

```bash
# Arreter le serveur (Ctrl+C) puis relancer
npm run start:dev
# ou
npx nx serve inventory-service
```

### Option 3 : Rebuild complet (si necessaire)

```bash
npm run build
npm run start
```

---

## Verification de la Configuration

### 1. Via l'endpoint API `/api/config`

```bash
curl http://localhost:3000/api/config
```

**Reponse attendue en mode Whisper :**

```json
{
  "speechToTextMode": "whisper",
  "llmEnabled": false
}
```

### 2. Via les logs du serveur

Au demarrage, le service doit instancier `WhisperSpeechToTextService`.
Si la cle API est manquante, une erreur sera affichee :

```
Error: OPENAI_API_KEY is required for Whisper service
```

### 3. Via Swagger UI

Acceder a `http://localhost:3000/api` et verifier que l'endpoint `GET /config` retourne le mode `whisper`.

---

## Comportement Frontend

Le frontend detecte **automatiquement** le mode configure via l'endpoint `/api/config` au demarrage.

### Mode Mock (par defaut)

- Affiche un **champ texte (textarea)** pour saisir les observations
- Pas d'enregistrement audio

### Mode Whisper (active)

- Affiche un **bouton microphone** pour enregistrer
- Visualisation waveform en temps reel pendant l'enregistrement
- Controles : Pause / Reprendre / Arreter / Supprimer
- Lecture de l'enregistrement avant validation
- L'audio est envoye au backend pour transcription via Whisper API

### Aucune modification frontend necessaire

Le frontend s'adapte automatiquement grace au store Zustand qui charge la configuration au demarrage via le hook `useConfig()`.

---

## Specifications Techniques

### Formats Audio Supportes

| Format | Extension | Support |
|--------|-----------|---------|
| WebM   | `.webm`   | Principal (Chrome, Firefox) |
| MP4    | `.mp4`    | Fallback (Safari) |
| WAV    | `.wav`    | Supporte |
| MP3    | `.mp3`    | Supporte |

Le frontend utilise `MediaRecorder` avec detection automatique :
```javascript
MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4'
```

### Limites

| Parametre | Valeur |
|-----------|--------|
| Taille max fichier audio | 10 MB |
| Timeout transcription | 30 secondes |
| Langue | Francais (`fr`) |
| Modele | `whisper-1` |

### Endpoint Backend pour Audio

```
POST /api/attention-points/:id/review/audio
Content-Type: multipart/form-data

Parametres :
- audio: File (fichier audio)
- inspectionId: string
- newStatus: 'OPEN' | 'STABLE' | 'IMPROVED' | 'WORSENED' | 'CLOSED'
- photos360Ids: string (optionnel, IDs separes par virgule)
```

---

## Tarification OpenAI

### Prix Whisper API (a verifier sur openai.com)

| Modele | Prix |
|--------|------|
| whisper-1 | ~$0.006 / minute d'audio |

### Estimation de couts

| Usage | Duree moyenne | Cout estime |
|-------|---------------|-------------|
| 1 revision point | ~30 sec | ~$0.003 |
| 10 revisions/jour | ~5 min | ~$0.03 |
| 100 revisions/jour | ~50 min | ~$0.30 |

> Ces tarifs sont indicatifs. Consultez [openai.com/pricing](https://openai.com/pricing) pour les tarifs actuels.

---

## Troubleshooting

### Erreur : "OPENAI_API_KEY is required for Whisper service"

**Cause** : La variable `OPENAI_API_KEY` n'est pas definie ou est vide.

**Solution** :
1. Verifier que la cle est presente dans `.env`
2. Verifier qu'il n'y a pas d'espace avant/apres la cle
3. Redemarrer le serveur

### Erreur : "Whisper API error: 401 - Unauthorized"

**Cause** : Cle API invalide ou expiree.

**Solution** :
1. Verifier la cle sur [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Generer une nouvelle cle si necessaire
3. Verifier que le compte a une methode de paiement valide

### Erreur : "Whisper API error: 429 - Too Many Requests"

**Cause** : Limite de requetes atteinte (rate limiting).

**Solution** :
1. Attendre quelques secondes entre les requetes
2. Augmenter les limites sur le dashboard OpenAI
3. Implementer un retry avec backoff exponentiel (amelioration future)

### Erreur : "Audio file too large (max 10MB)"

**Cause** : Fichier audio trop volumineux.

**Solution** :
1. Limiter la duree d'enregistrement (max ~3-4 minutes en WebM)
2. Le frontend devrait afficher un message si l'enregistrement est trop long

### Le frontend affiche toujours le mode texte

**Cause** : Le frontend n'a pas recharge la configuration.

**Solution** :
1. Rafraichir la page (F5 / Cmd+R)
2. Vider le cache du navigateur
3. Verifier que le backend retourne bien `"speechToTextMode": "whisper"`

### Erreur microphone : "Impossible d'acceder au microphone"

**Cause** : Permission microphone refusee par le navigateur.

**Solution** :
1. Cliquer sur l'icone cadenas dans la barre d'adresse
2. Autoriser l'acces au microphone
3. Rafraichir la page

---

## Retour au Mode Mock

Pour desactiver Whisper et revenir au mode texte :

### 1. Modifier `.env`

```env
SPEECH_TO_TEXT_PROVIDER=mock
# OPENAI_API_KEY n'est plus necessaire
```

### 2. Redemarrer le backend

```bash
docker-compose restart
# ou
npm run start:dev
```

### 3. Verifier

```bash
curl http://localhost:3000/api/config
# Doit retourner: {"speechToTextMode":"mock","llmEnabled":false}
```

---

## Resume des Etapes

```
1. Obtenir une cle API OpenAI
2. Modifier .env :
   - SPEECH_TO_TEXT_PROVIDER=whisper
   - OPENAI_API_KEY=sk-...
3. Redemarrer le backend
4. Verifier via GET /api/config
5. Rafraichir le frontend
6. Tester l'enregistrement vocal
```

---

## Architecture du Service Speech-to-Text

```
                    ┌─────────────────────────────────────┐
                    │         SpeechToTextModule          │
                    │            (Factory)                │
                    └───────────────┬─────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
          SPEECH_TO_TEXT_PROVIDER             SPEECH_TO_TEXT_PROVIDER
                = 'mock'                            = 'whisper'
                    │                               │
                    ▼                               ▼
    ┌───────────────────────────┐   ┌───────────────────────────┐
    │  MockSpeechToTextService  │   │ WhisperSpeechToTextService│
    │  (retourne texte tel quel)│   │   (appel OpenAI API)      │
    └───────────────────────────┘   └───────────────────────────┘
```

### Fichiers Impliques

| Fichier | Role |
|---------|------|
| `speech-to-text.interface.ts` | Interface `ISpeechToTextService` |
| `mock-speech-to-text.service.ts` | Implementation mode mock |
| `whisper-speech-to-text.service.ts` | Implementation Whisper |
| `speech-to-text.module.ts` | Factory pattern pour injection |
| `config.controller.ts` | Expose le mode actif au frontend |

---

*Document genere le 2026-02-05*
