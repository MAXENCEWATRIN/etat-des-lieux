import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import {
  S3Client,
  PutObjectCommand,
  HeadBucketCommand,
  CreateBucketCommand,
} from '@aws-sdk/client-s3';
import * as schema from '../src/infrastructure/persistence/drizzle/schema';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  region: 'us-east-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || 'minioadmin',
    secretAccessKey: process.env.S3_SECRET_KEY || 'minioadmin',
  },
  forcePathStyle: true,
});

const BUCKET_NAME = process.env.S3_BUCKET_NAME || 'inventory-photos';
const S3_ENDPOINT = process.env.S3_ENDPOINT || 'http://localhost:9000';
const SAMPLE_PICTURES_DIR = path.resolve(__dirname, '../../../sample_pictures');
// Fixed UUIDs for deterministic debugging
const PROP1 = '10000000-0000-4000-a000-000000000001';
const PROP2 = '10000000-0000-4000-a000-000000000002';
const PROP3 = '10000000-0000-4000-a000-000000000003';
const PROP4 = '10000000-0000-4000-a000-000000000004';

const P1_INS1 = '20000000-0001-4000-a000-000000000001';
const P1_INS2 = '20000000-0001-4000-a000-000000000002';
const P1_INS3 = '20000000-0001-4000-a000-000000000003';
const P2_INS1 = '20000000-0002-4000-a000-000000000001';
const P2_INS2 = '20000000-0002-4000-a000-000000000002';
const P3_INS1 = '20000000-0003-4000-a000-000000000001';
const P4_INS1 = '20000000-0004-4000-a000-000000000001';

const P1I1_R1 = '30000000-0001-4001-a000-000000000001';
const P1I1_R2 = '30000000-0001-4001-a000-000000000002';
const P1I1_R3 = '30000000-0001-4001-a000-000000000003';
const P1I2_R1 = '30000000-0001-4002-a000-000000000001';
const P1I2_R2 = '30000000-0001-4002-a000-000000000002';
const P1I2_R3 = '30000000-0001-4002-a000-000000000003';
const P1I3_R1 = '30000000-0001-4003-a000-000000000001';
const P1I3_R2 = '30000000-0001-4003-a000-000000000002';
const P1I3_R3 = '30000000-0001-4003-a000-000000000003';
const P2I1_R1 = '30000000-0002-4001-a000-000000000001';
const P2I1_R2 = '30000000-0002-4001-a000-000000000002';
const P2I2_R1 = '30000000-0002-4002-a000-000000000001';
const P2I2_R2 = '30000000-0002-4002-a000-000000000002';
const P3I1_R1 = '30000000-0003-4001-a000-000000000001';
const P3I1_R2 = '30000000-0003-4001-a000-000000000002';
const P3I1_R3 = '30000000-0003-4001-a000-000000000003';
const P3I1_R4 = '30000000-0003-4001-a000-000000000004';
const P4I1_R1 = '30000000-0004-4001-a000-000000000001';
const P4I1_R2 = '30000000-0004-4001-a000-000000000002';
const AUD_01 = '40000000-0000-4000-a000-000000000001';
const AUD_02 = '40000000-0000-4000-a000-000000000002';
const AUD_03 = '40000000-0000-4000-a000-000000000003';
const AUD_04 = '40000000-0000-4000-a000-000000000004';
const AUD_05 = '40000000-0000-4000-a000-000000000005';
const AUD_06 = '40000000-0000-4000-a000-000000000006';
const AUD_07 = '40000000-0000-4000-a000-000000000007';
const AUD_08 = '40000000-0000-4000-a000-000000000008';
const AUD_09 = '40000000-0000-4000-a000-000000000009';
const AUD_10 = '40000000-0000-4000-a000-000000000010';
const AUD_11 = '40000000-0000-4000-a000-000000000011';

const AP_01 = '50000000-0000-4000-a000-000000000001';
const AP_02 = '50000000-0000-4000-a000-000000000002';
const AP_03 = '50000000-0000-4000-a000-000000000003';
const AP_04 = '50000000-0000-4000-a000-000000000004';
const AP_05 = '50000000-0000-4000-a000-000000000005';
const AP_06 = '50000000-0000-4000-a000-000000000006';
const AP_07 = '50000000-0000-4000-a000-000000000007';
const AP_08 = '50000000-0000-4000-a000-000000000008';
const AP_09 = '50000000-0000-4000-a000-000000000009';
const AP_10 = '50000000-0000-4000-a000-000000000010';
const AP_11 = '50000000-0000-4000-a000-000000000011';
const AP_12 = '50000000-0000-4000-a000-000000000012';

const PR_01 = '60000000-0000-4000-a000-000000000001';
const PR_02 = '60000000-0000-4000-a000-000000000002';

const PHO_01 = '70000000-0000-4000-a000-000000000001';
const PHO_02 = '70000000-0000-4000-a000-000000000002';
const PHO_03 = '70000000-0000-4000-a000-000000000003';
const PHO_04 = '70000000-0000-4000-a000-000000000004';

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function dateStr(n: number): string {
  return daysAgo(n).toISOString().split('T')[0];
}
const uploadedImages = new Map<string, string>();

async function ensureBucketExists(): Promise<void> {
  try {
    await s3Client.send(new HeadBucketCommand({ Bucket: BUCKET_NAME }));
    console.log(`Bucket '${BUCKET_NAME}' exists.`);
  } catch (error: any) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
      console.log(`Creating bucket '${BUCKET_NAME}'...`);
      await s3Client.send(new CreateBucketCommand({ Bucket: BUCKET_NAME }));
      console.log(`Bucket '${BUCKET_NAME}' created.`);
    } else {
      throw error;
    }
  }
}

async function uploadImageToS3(
  localPath: string,
  s3Key: string,
): Promise<{ url: string; size: number } | null> {
  if (uploadedImages.has(localPath)) {
    return { url: uploadedImages.get(localPath)!, size: fs.statSync(localPath).size };
  }
  if (!fs.existsSync(localPath)) return null;
  const fileBuffer = fs.readFileSync(localPath);
  try {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET_NAME,
        Key: s3Key,
        Body: fileBuffer,
        ContentType: 'image/jpeg',
      }),
    );
    const url = `${S3_ENDPOINT}/${BUCKET_NAME}/${s3Key}`;
    uploadedImages.set(localPath, url);
    return { url, size: fs.statSync(localPath).size };
  } catch {
    return null;
  }
}

async function uploadOrPlaceholder(
  roomImageFile: string,
  s3Key: string,
): Promise<{ url: string; size: number }> {
  const localPath = path.join(SAMPLE_PICTURES_DIR, 'rooms', roomImageFile);
  const result = await uploadImageToS3(localPath, s3Key);
  if (result) return result;
  return { url: `${S3_ENDPOINT}/${BUCKET_NAME}/${s3Key}`, size: 1500000 };
}
async function seed() {
  console.log('Starting seed...');

  try {
    await ensureBucketExists();
  } catch {
    console.error('Failed to connect to S3/MinIO. Make sure MinIO is running.');
  }

  // Clear existing data
  console.log('Clearing existing data...');
  await db.delete(schema.pointReviews);
  await db.delete(schema.roomDescriptions);
  await db.delete(schema.photos360);
  await db.delete(schema.attentionPoints);
  await db.delete(schema.rooms);
  await db.delete(schema.inspections);
  await db.delete(schema.properties);
  // ---- Properties ----
  console.log('Inserting properties...');
  await db.insert(schema.properties).values([
    {
      id: PROP1,
      addressStreet: '15 Rue de la Paix',
      addressCity: 'Paris',
      addressPostalCode: '75002',
      addressCountry: 'France',
      propertyType: 'Appartement',
      surfaceM2: 65,
      roomConfigs: [
        { type: 'Salon', count: 1 },
        { type: 'Cuisine', count: 1 },
        { type: 'Chambre', count: 1 },
      ],
    },
    {
      id: PROP2,
      addressStreet: '42 Avenue des Champs-Elysees',
      addressCity: 'Paris',
      addressPostalCode: '75008',
      addressCountry: 'France',
      propertyType: 'Appartement',
      surfaceM2: 120,
      roomConfigs: [
        { type: 'Salon', count: 1 },
        { type: 'Salle de bain', count: 1 },
      ],
    },
    {
      id: PROP3,
      addressStreet: '8 Rue du Commerce',
      addressCity: 'Lyon',
      addressPostalCode: '69002',
      addressCountry: 'France',
      propertyType: 'Studio',
      surfaceM2: 28,
      roomConfigs: [
        { type: 'Salon', count: 1 },
        { type: 'Cuisine', count: 1 },
        { type: 'Salle de bain', count: 1 },
        { type: 'WC', count: 1 },
      ],
    },
    {
      id: PROP4,
      addressStreet: '23 Boulevard Victor Hugo',
      addressCity: 'Nice',
      addressPostalCode: '06000',
      addressCountry: 'France',
      propertyType: 'Maison',
      surfaceM2: 180,
      roomConfigs: [
        { type: 'Salon', count: 1 },
        { type: 'Chambre', count: 2 },
      ],
    },
  ]);
  // ---- Inspections ----
  console.log('Inserting inspections...');
  await db.insert(schema.inspections).values([
    { id: P1_INS1, propertyId: PROP1, type: 'ENTRY', status: 'COMPLETED', scheduledDate: dateStr(365), createdAt: daysAgo(365), updatedAt: daysAgo(365) },
    { id: P1_INS2, propertyId: PROP1, type: 'EXIT', status: 'SIGNED', scheduledDate: dateStr(180), createdAt: daysAgo(180), updatedAt: daysAgo(180) },
    { id: P1_INS3, propertyId: PROP1, type: 'ENTRY', status: 'IN_PROGRESS', scheduledDate: dateStr(0), createdAt: daysAgo(1), updatedAt: daysAgo(0) },
    { id: P2_INS1, propertyId: PROP2, type: 'ENTRY', status: 'COMPLETED', scheduledDate: dateStr(200), createdAt: daysAgo(200), updatedAt: daysAgo(200) },
    { id: P2_INS2, propertyId: PROP2, type: 'EXIT', status: 'IN_PROGRESS', scheduledDate: dateStr(0), createdAt: daysAgo(2), updatedAt: daysAgo(0) },
    { id: P3_INS1, propertyId: PROP3, type: 'ENTRY', status: 'IN_PROGRESS', scheduledDate: dateStr(0), createdAt: daysAgo(0), updatedAt: daysAgo(0) },
    { id: P4_INS1, propertyId: PROP4, type: 'ENTRY', status: 'COMPLETED', scheduledDate: dateStr(90), createdAt: daysAgo(90), updatedAt: daysAgo(90) },
  ]);
  // ---- Rooms ----
  console.log('Inserting rooms...');
  await db.insert(schema.rooms).values([
    // P1 INS1 past - all FROZEN
    { id: P1I1_R1, inspectionId: P1_INS1, name: 'Salon', orderIndex: 0, status: 'FROZEN', consolidationText: 'Salon en bon etat general. Murs blancs, parquet chene clair.', enrichedConsolidationText: 'Salon en bon etat general. Murs blancs, parquet chene clair sans rayures.', createdAt: daysAgo(365) },
    { id: P1I1_R2, inspectionId: P1_INS1, name: 'Cuisine', orderIndex: 1, status: 'FROZEN', consolidationText: 'Cuisine equipee complete. Plan de travail granit.', enrichedConsolidationText: 'Cuisine equipee complete avec plan de travail en granit et plaque a induction fonctionnelle.', createdAt: daysAgo(365) },
    { id: P1I1_R3, inspectionId: P1_INS1, name: 'Chambre', orderIndex: 2, status: 'FROZEN', consolidationText: 'Chambre spacieuse. Placard integre. Volet roulant OK.', enrichedConsolidationText: 'Chambre spacieuse avec placard integre en bon etat. Volet roulant electrique fonctionnel.', createdAt: daysAgo(365) },
    // P1 INS2 past - all FROZEN
    { id: P1I2_R1, inspectionId: P1_INS2, name: 'Salon', orderIndex: 0, status: 'FROZEN', consolidationText: 'Salon correct. Traces d\'usure sur parquet.', enrichedConsolidationText: 'Salon dans un etat correct. Traces d\'usure visibles sur le parquet.', createdAt: daysAgo(180) },
    { id: P1I2_R2, inspectionId: P1_INS2, name: 'Cuisine', orderIndex: 1, status: 'FROZEN', consolidationText: 'Cuisine en etat d\'usage normal. Joint silicone a refaire.', enrichedConsolidationText: 'Cuisine en etat d\'usage normal conforme a la duree de location.', createdAt: daysAgo(180) },
    { id: P1I2_R3, inspectionId: P1_INS2, name: 'Chambre', orderIndex: 2, status: 'FROZEN', consolidationText: 'Chambre en bon etat. Legere trace au plafond.', enrichedConsolidationText: 'Chambre en bon etat general. Legere trace jaunatre au plafond.', createdAt: daysAgo(180) },
    // P1 INS3 active - mixed statuses
    { id: P1I3_R1, inspectionId: P1_INS3, name: 'Salon', orderIndex: 0, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(1) },
    { id: P1I3_R2, inspectionId: P1_INS3, name: 'Cuisine', orderIndex: 1, status: 'REVIEWED', consolidationText: 'Cuisine propre. Plan de travail en bon etat. Robinet fonctionne correctement. Hotte aspirante operationnelle.', enrichedConsolidationText: null, createdAt: daysAgo(1) },
    { id: P1I3_R3, inspectionId: P1_INS3, name: 'Chambre', orderIndex: 2, status: 'FROZEN', consolidationText: 'Chambre en excellent etat. Peinture fraiche, parquet impeccable.', enrichedConsolidationText: 'Chambre en excellent etat. Peinture fraichement refaite, parquet en parfait etat.', createdAt: daysAgo(1) },

    // P2 INS1 past - all FROZEN
    { id: P2I1_R1, inspectionId: P2_INS1, name: 'Salon', orderIndex: 0, status: 'FROZEN', consolidationText: 'Grand salon lumineux. Baie vitree sans defaut.', enrichedConsolidationText: 'Grand salon lumineux avec baie vitree en parfait etat.', createdAt: daysAgo(200) },
    { id: P2I1_R2, inspectionId: P2_INS1, name: 'Salle de bain', orderIndex: 1, status: 'FROZEN', consolidationText: 'Salle de bain complete. Douche a italienne.', enrichedConsolidationText: 'Salle de bain complete avec douche a italienne fonctionnelle.', createdAt: daysAgo(200) },

    // P2 INS2 active - mixed
    { id: P2I2_R1, inspectionId: P2_INS2, name: 'Salon', orderIndex: 0, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(2) },
    { id: P2I2_R2, inspectionId: P2_INS2, name: 'Salle de bain', orderIndex: 1, status: 'REVIEWED', consolidationText: 'Salle de bain avec traces de calcaire sur la robinetterie. Joints de douche legerement noircis.', enrichedConsolidationText: null, createdAt: daysAgo(2) },
    // P3 INS1 active - all OPEN (fresh)
    { id: P3I1_R1, inspectionId: P3_INS1, name: 'Salon', orderIndex: 0, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(0) },
    { id: P3I1_R2, inspectionId: P3_INS1, name: 'Cuisine', orderIndex: 1, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(0) },
    { id: P3I1_R3, inspectionId: P3_INS1, name: 'Salle de bain', orderIndex: 2, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(0) },
    { id: P3I1_R4, inspectionId: P3_INS1, name: 'WC', orderIndex: 3, status: 'OPEN', consolidationText: null, enrichedConsolidationText: null, createdAt: daysAgo(0) },

    // P4 INS1 past - all FROZEN
    { id: P4I1_R1, inspectionId: P4_INS1, name: 'Salon', orderIndex: 0, status: 'FROZEN', consolidationText: 'Salon spacieux. Cheminee decorative.', enrichedConsolidationText: 'Salon spacieux avec cheminee decorative non fonctionnelle en bon etat.', createdAt: daysAgo(90) },
    { id: P4I1_R2, inspectionId: P4_INS1, name: 'Chambre', orderIndex: 1, status: 'FROZEN', consolidationText: 'Chambre avec dressing. Fenetre double vitrage.', enrichedConsolidationText: 'Chambre equipee avec un dressing integre en bon etat.', createdAt: daysAgo(90) },
  ]);
  // ---- Audio Segments (room_descriptions) ----
  console.log('Inserting audio segments...');
  await db.insert(schema.roomDescriptions).values([
    // P1 INS3 Salon (OPEN) - 2 segments, not finalized
    { id: AUD_01, inspectionId: P1_INS3, roomId: P1I3_R1, roomName: 'Salon', rawTranscription: 'Le salon est en bon etat general. Les murs sont blancs, il y a un parquet en chene.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 12, createdAt: daysAgo(0), updatedAt: daysAgo(0) },
    { id: AUD_02, inspectionId: P1_INS3, roomId: P1I3_R1, roomName: 'Salon', rawTranscription: 'Je note que la prise electrique a droite de la porte ne fonctionne pas. Le volet roulant est un peu dur.', improvedTranscription: null, orderIndex: 1, audioDurationSeconds: 15, createdAt: daysAgo(0), updatedAt: daysAgo(0) },

    // P1 INS3 Cuisine (REVIEWED) - 3 segments, finalized
    { id: AUD_03, inspectionId: P1_INS3, roomId: P1I3_R2, roomName: 'Cuisine', rawTranscription: 'La cuisine est propre et bien entretenue. Le plan de travail en granit est en bon etat sans eclats.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 8, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AUD_04, inspectionId: P1_INS3, roomId: P1I3_R2, roomName: 'Cuisine', rawTranscription: 'Le robinet fonctionne correctement, pas de fuite. La hotte aspirante est operationnelle.', improvedTranscription: null, orderIndex: 1, audioDurationSeconds: 7, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AUD_05, inspectionId: P1_INS3, roomId: P1I3_R2, roomName: 'Cuisine', rawTranscription: 'Les placards ferment bien. Evier propre. Le carrelage au sol est intact.', improvedTranscription: null, orderIndex: 2, audioDurationSeconds: 6, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    // P1 INS3 Chambre (FROZEN) - 2 segments
    { id: AUD_06, inspectionId: P1_INS3, roomId: P1I3_R3, roomName: 'Chambre', rawTranscription: 'La chambre est en excellent etat. La peinture a ete refaite recemment. Le parquet est impeccable.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 9, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AUD_07, inspectionId: P1_INS3, roomId: P1I3_R3, roomName: 'Chambre', rawTranscription: 'Le volet roulant fonctionne parfaitement. Le placard integre est en bon etat. Rien a signaler.', improvedTranscription: null, orderIndex: 1, audioDurationSeconds: 8, createdAt: daysAgo(1), updatedAt: daysAgo(1) },

    // P2 INS2 Salle de bain (REVIEWED) - 2 segments
    { id: AUD_08, inspectionId: P2_INS2, roomId: P2I2_R2, roomName: 'Salle de bain', rawTranscription: 'La salle de bain presente des traces de calcaire sur la robinetterie. Les joints de la douche sont noircis.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 11, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AUD_09, inspectionId: P2_INS2, roomId: P2I2_R2, roomName: 'Salle de bain', rawTranscription: 'Le carrelage est intact, pas de fissures. Le miroir est propre. La ventilation fonctionne.', improvedTranscription: null, orderIndex: 1, audioDurationSeconds: 7, createdAt: daysAgo(1), updatedAt: daysAgo(1) },

    // P1 INS1 past Salon - historical
    { id: AUD_10, inspectionId: P1_INS1, roomId: P1I1_R1, roomName: 'Salon', rawTranscription: 'Salon en bon etat general lors de entree dans les lieux. Murs propres, sol en bon etat.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 10, createdAt: daysAgo(365), updatedAt: daysAgo(365) },

    // P1 INS2 past Salon - historical
    { id: AUD_11, inspectionId: P1_INS2, roomId: P1I2_R1, roomName: 'Salon', rawTranscription: 'Salon etat de sortie. Usure normale du parquet. Peinture jaunie pres de la fenetre sud.', improvedTranscription: null, orderIndex: 0, audioDurationSeconds: 9, createdAt: daysAgo(180), updatedAt: daysAgo(180) },
  ]);
  // ---- Attention Points ----
  console.log('Inserting attention points...');
  await db.insert(schema.attentionPoints).values([
    { id: AP_01, propertyId: PROP1, roomName: 'Salon', category: 'DEGRADATION', currentStatus: 'STABLE', currentDescription: 'Legeres traces sur le mur est, probablement dues au deplacement de meubles.', isClosed: false, inspectionId: P1_INS1, createdAt: daysAgo(365), updatedAt: daysAgo(365) },
    { id: AP_02, propertyId: PROP1, roomName: 'Cuisine', category: 'EQUIPMENT', currentStatus: 'OPEN', currentDescription: 'Joint silicone autour de evier presentant des signes de decollement.', isClosed: false, inspectionId: P1_INS2, createdAt: daysAgo(180), updatedAt: daysAgo(180) },
    { id: AP_03, propertyId: PROP1, roomName: 'Chambre', category: 'DEGRADATION', currentStatus: 'STABLE', currentDescription: 'Legere trace jaunatre au plafond, possiblement ancienne infiltration.', isClosed: false, inspectionId: P1_INS2, createdAt: daysAgo(180), updatedAt: daysAgo(180) },
    { id: AP_04, propertyId: PROP1, roomName: 'Cuisine', category: 'CLEANLINESS', currentStatus: 'OPEN', currentDescription: 'Cuisine propre et bien entretenue, aucun probleme de proprete constate.', isClosed: false, inspectionId: P1_INS3, createdAt: daysAgo(0), updatedAt: daysAgo(0) },
    { id: AP_05, propertyId: PROP1, roomName: 'Chambre', category: 'EQUIPMENT', currentStatus: 'IMPROVED', currentDescription: 'Volet roulant fonctionne parfaitement, amelioration par rapport a la precedente inspection.', isClosed: false, inspectionId: P1_INS3, createdAt: daysAgo(0), updatedAt: daysAgo(0) },
    { id: AP_06, propertyId: PROP2, roomName: 'Salon', category: 'DEGRADATION', currentStatus: 'OPEN', currentDescription: 'Micro-fissure sur le mur porteur cote nord.', isClosed: false, inspectionId: P2_INS1, createdAt: daysAgo(200), updatedAt: daysAgo(200) },
    { id: AP_07, propertyId: PROP2, roomName: 'Salle de bain', category: 'CLEANLINESS', currentStatus: 'OPEN', currentDescription: 'Traces de calcaire sur le pommeau de douche.', isClosed: false, inspectionId: P2_INS1, createdAt: daysAgo(200), updatedAt: daysAgo(200) },
    { id: AP_08, propertyId: PROP2, roomName: 'Salle de bain', category: 'CLEANLINESS', currentStatus: 'WORSENED', currentDescription: 'Joints de douche noircis, degradation par rapport a inspection precedente.', isClosed: false, inspectionId: P2_INS2, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AP_09, propertyId: PROP2, roomName: 'Salle de bain', category: 'CLEANLINESS', currentStatus: 'STABLE', currentDescription: 'Calcaire toujours present sur la robinetterie, situation inchangee.', isClosed: false, inspectionId: P2_INS2, createdAt: daysAgo(1), updatedAt: daysAgo(1) },
    { id: AP_10, propertyId: PROP4, roomName: 'Salon', category: 'OTHER', currentStatus: 'CLOSED', currentDescription: 'Cheminee decorative, fonctionnement verifie et conforme.', isClosed: true, inspectionId: P4_INS1, createdAt: daysAgo(90), updatedAt: daysAgo(90) },
    { id: AP_11, propertyId: PROP4, roomName: 'Chambre', category: 'EQUIPMENT', currentStatus: 'OPEN', currentDescription: 'Poignee de fenetre legerement desserree.', isClosed: false, inspectionId: P4_INS1, createdAt: daysAgo(90), updatedAt: daysAgo(90) },
    { id: AP_12, propertyId: PROP4, roomName: 'Chambre', category: 'DEGRADATION', currentStatus: 'OPEN', currentDescription: 'Legere trace de humidite dans le coin superieur droit.', isClosed: false, inspectionId: P4_INS1, createdAt: daysAgo(90), updatedAt: daysAgo(90) },
  ]);
  // ---- Point Reviews ----
  console.log('Inserting point reviews...');
  await db.insert(schema.pointReviews).values([
    { id: PR_01, pointId: AP_01, inspectionId: P1_INS2, rawTranscription: 'Les traces sur le mur sont toujours presentes mais stable.', improvedTranscription: 'Traces sur le mur est toujours presentes, situation stable.', audioDurationSeconds: 8, statusBefore: 'OPEN', statusAfter: 'STABLE', photos360Ids: [], createdAt: daysAgo(180) },
    { id: PR_02, pointId: AP_07, inspectionId: P2_INS2, rawTranscription: 'Le calcaire est toujours present sur le pommeau. Pas devolution.', improvedTranscription: 'Traces de calcaire toujours presentes sur le pommeau de douche, situation inchangee.', audioDurationSeconds: 6, statusBefore: 'OPEN', statusAfter: 'STABLE', photos360Ids: [], createdAt: daysAgo(1) },
  ]);
  // ---- Photos ----
  console.log('Inserting photos...');
  const photo1 = await uploadOrPlaceholder('salon.jpg', `inspections/${P1I3_R1}/photos/${PHO_01}.jpg`);
  const photo2 = await uploadOrPlaceholder('cuisine.jpg', `inspections/${P1I3_R2}/photos/${PHO_02}.jpg`);
  const photo3 = await uploadOrPlaceholder('chambre.jpg', `inspections/${P1I3_R3}/photos/${PHO_03}.jpg`);
  const photo4 = await uploadOrPlaceholder('salle_de_bain.jpg', `inspections/${P2I2_R2}/photos/${PHO_04}.jpg`);

  await db.insert(schema.photos360).values([
    { id: PHO_01, roomId: P1I3_R1, storageUrl: photo1.url, fileSize: photo1.size, capturedAt: daysAgo(0) },
    { id: PHO_02, roomId: P1I3_R2, storageUrl: photo2.url, fileSize: photo2.size, capturedAt: daysAgo(1) },
    { id: PHO_03, roomId: P1I3_R3, storageUrl: photo3.url, fileSize: photo3.size, capturedAt: daysAgo(1) },
    { id: PHO_04, roomId: P2I2_R2, storageUrl: photo4.url, fileSize: photo4.size, capturedAt: daysAgo(1) },
  ]);
  // ---- Summary ----
  console.log('-----------------------------------');
  console.log('Seed completed successfully!');
  console.log('-----------------------------------');
  console.log('Created:');
  console.log('  4 properties (with roomConfigs)');
  console.log('  7 inspections (3 IN_PROGRESS, 3 COMPLETED, 1 SIGNED)');
  console.log('  22 rooms (mixed OPEN/REVIEWED/FROZEN statuses)');
  console.log('  11 audio segments (room_descriptions)');
  console.log('  12 attention points (with inspectionId)');
  console.log('  2 point reviews');
  console.log('  4 photos');
  console.log('-----------------------------------');
  console.log('');
  console.log('Key test scenarios:');
  console.log('  P1 INS3 (15 Rue de la Paix) - active with OPEN/REVIEWED/FROZEN rooms');
  console.log('  P2 INS2 (42 Ave Champs-Elysees) - active with OPEN/REVIEWED rooms');
  console.log('  P3 INS1 (8 Rue du Commerce) - fresh, all rooms OPEN');
  console.log('-----------------------------------');

  await pool.end();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
