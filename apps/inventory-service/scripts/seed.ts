import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';
import { S3Client, PutObjectCommand, HeadBucketCommand, CreateBucketCommand } from '@aws-sdk/client-s3';
import * as schema from '../src/infrastructure/persistence/drizzle/schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

// S3/MinIO client configuration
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

// Sample data
const PROPERTIES = [
  {
    id: uuidv4(),
    addressStreet: '15 Rue de la Paix',
    addressCity: 'Paris',
    addressPostalCode: '75002',
    addressCountry: 'France',
    propertyType: 'Appartement',
    surfaceM2: 65,
  },
  {
    id: uuidv4(),
    addressStreet: '42 Avenue des Champs-Elysees',
    addressCity: 'Paris',
    addressPostalCode: '75008',
    addressCountry: 'France',
    propertyType: 'Appartement',
    surfaceM2: 120,
  },
  {
    id: uuidv4(),
    addressStreet: '8 Rue du Commerce',
    addressCity: 'Lyon',
    addressPostalCode: '69002',
    addressCountry: 'France',
    propertyType: 'Studio',
    surfaceM2: 28,
  },
  {
    id: uuidv4(),
    addressStreet: '23 Boulevard Victor Hugo',
    addressCity: 'Nice',
    addressPostalCode: '06000',
    addressCountry: 'France',
    propertyType: 'Maison',
    surfaceM2: 180,
  },
  {
    id: uuidv4(),
    addressStreet: '5 Place Bellecour',
    addressCity: 'Lyon',
    addressPostalCode: '69002',
    addressCountry: 'France',
    propertyType: 'Appartement',
    surfaceM2: 85,
  },
];

// Room templates with corresponding image file names
const ROOM_TEMPLATES: { name: string; imageFile: string }[] = [
  { name: 'Salon', imageFile: 'salon.jpg' },
  { name: 'Cuisine', imageFile: 'cuisine.jpg' },
  { name: 'Chambre principale', imageFile: 'chambre.jpg' },
  { name: 'Chambre 2', imageFile: 'chambre_2.jpg' },
  { name: 'Salle de bain', imageFile: 'salle_de_bain.jpg' },
  { name: 'WC', imageFile: 'wc.jpg' },
  { name: 'Entree', imageFile: 'entree.jpg' },
  { name: 'Couloir', imageFile: 'couloir.jpg' },
  { name: 'Balcon', imageFile: 'balcon.jpg' },
  { name: 'Cave', imageFile: 'cave.jpg' },
];

// Attention point templates with image mappings
const ATTENTION_POINT_TEMPLATES = [
  {
    category: 'DEGRADATION',
    imageFolder: 'degradation',
    descriptions: [
      { text: 'Fissure visible sur le mur pres de la fenetre', image: 'fissure_mur.jpg' },
      { text: 'Peinture ecaillee au niveau du plafond', image: 'peinture_ecaillee.jpg' },
      { text: 'Traces d\'humidite dans le coin de la piece', image: 'humidite.jpg' },
      { text: 'Parquet abime pres de la porte', image: 'parquet_abime.jpg' },
      { text: 'Carrelage fele dans la salle de bain', image: 'fissure_mur.jpg' },
    ],
  },
  {
    category: 'EQUIPMENT',
    imageFolder: 'equipment',
    descriptions: [
      { text: 'Volet roulant bloque en position mi-haute', image: 'volet.jpg' },
      { text: 'Robinet qui goutte dans la cuisine', image: 'robinet.jpg' },
      { text: 'Prise electrique non fonctionnelle', image: 'prise_electrique.jpg' },
      { text: 'Interrupteur defaillant', image: 'interrupteur.jpg' },
      { text: 'Poignee de porte desserree', image: 'volet.jpg' },
    ],
  },
  {
    category: 'CLEANLINESS',
    imageFolder: 'cleanliness',
    descriptions: [
      { text: 'Traces de calcaire sur la robinetterie', image: 'calcaire.jpg' },
      { text: 'Joints de carrelage noircis', image: 'joints_noircis.jpg' },
      { text: 'Moisissure dans les coins de la douche', image: 'moisissure.jpg' },
      { text: 'Taches sur la moquette', image: 'moisissure.jpg' },
    ],
  },
  {
    category: 'OTHER',
    imageFolder: 'other',
    descriptions: [
      { text: 'Odeur persistante dans le placard', image: 'plinthe.jpg' },
      { text: 'Store venitien tordu', image: 'store.jpg' },
      { text: 'Plinthes decollees', image: 'plinthe.jpg' },
    ],
  },
];

// Image cache to avoid uploading duplicates
const uploadedImages = new Map<string, string>();

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomSubset<T>(arr: T[], min: number, max: number): T[] {
  const count = Math.floor(Math.random() * (max - min + 1)) + min;
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function getRandomDate(daysBack: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * daysBack));
  return date;
}

function getFutureDate(daysAhead: number): string {
  const date = new Date();
  date.setDate(date.getDate() + Math.floor(Math.random() * daysAhead) + 1);
  return date.toISOString().split('T')[0];
}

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
  // Check cache
  if (uploadedImages.has(localPath)) {
    const cachedUrl = uploadedImages.get(localPath)!;
    const stats = fs.statSync(localPath);
    return { url: cachedUrl, size: stats.size };
  }

  // Check if file exists
  if (!fs.existsSync(localPath)) {
    console.log(`  Warning: Image not found: ${localPath}`);
    return null;
  }

  const fileBuffer = fs.readFileSync(localPath);
  const stats = fs.statSync(localPath);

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
    return { url, size: stats.size };
  } catch (error) {
    console.error(`  Failed to upload ${localPath}: ${error}`);
    return null;
  }
}

function getRoomImagePath(imageFile: string): string {
  return path.join(SAMPLE_PICTURES_DIR, 'rooms', imageFile);
}

function getAttentionPointImagePath(category: string, imageFile: string): string {
  return path.join(SAMPLE_PICTURES_DIR, 'attention_points', category, imageFile);
}

async function seed() {
  console.log('Starting seed...\n');

  // Ensure S3 bucket exists
  console.log('Checking S3/MinIO bucket...');
  try {
    await ensureBucketExists();
  } catch (error) {
    console.error('Failed to connect to S3/MinIO. Make sure MinIO is running.');
    console.error('You can start it with: docker-compose up -d minio');
    throw error;
  }

  // Check if sample pictures exist
  const roomsDir = path.join(SAMPLE_PICTURES_DIR, 'rooms');
  const hasRoomImages = fs.existsSync(roomsDir) && fs.readdirSync(roomsDir).some(f => f.endsWith('.jpg'));

  if (!hasRoomImages) {
    console.log('\nNo sample images found in sample_pictures/');
    console.log('Run: npm run db:download-images (from apps/inventory-service)');
    console.log('Or add your own images to sample_pictures/rooms/ and sample_pictures/attention_points/\n');
    console.log('Continuing with placeholder URLs...\n');
  } else {
    console.log('Sample images found, will upload to S3/MinIO.\n');
  }

  // Clear existing data
  console.log('Clearing existing data...');
  await db.delete(schema.pointReviews);
  await db.delete(schema.photos360);
  await db.delete(schema.rooms);
  await db.delete(schema.inspections);
  await db.delete(schema.attentionPoints);
  await db.delete(schema.properties);

  // Insert properties
  console.log('Inserting properties...');
  await db.insert(schema.properties).values(PROPERTIES);

  // For each property, create inspections and attention points
  for (const property of PROPERTIES) {
    console.log(`\nProcessing property: ${property.addressStreet}...`);

    // Create 1-3 inspections per property
    const inspectionCount = Math.floor(Math.random() * 3) + 1;
    const inspectionIds: string[] = [];
    const roomPhotoIds: string[] = []; // Track uploaded photo IDs for reviews

    for (let i = 0; i < inspectionCount; i++) {
      const inspectionId = uuidv4();
      inspectionIds.push(inspectionId);

      const isFirst = i === 0;
      const type = isFirst ? 'ENTRY' : (Math.random() > 0.5 ? 'EXIT' : 'ENTRY');
      const status = i === inspectionCount - 1
        ? getRandomElement(['DRAFT', 'IN_PROGRESS'])
        : getRandomElement(['COMPLETED', 'SIGNED']);

      const createdAt = getRandomDate(365 - i * 100);

      await db.insert(schema.inspections).values({
        id: inspectionId,
        propertyId: property.id,
        type,
        status,
        scheduledDate: status === 'DRAFT' || status === 'IN_PROGRESS' ? getFutureDate(30) : null,
        createdAt,
        updatedAt: createdAt,
      });

      // Add rooms to inspection
      const roomTemplates = getRandomSubset(ROOM_TEMPLATES, 3, 7);
      for (let j = 0; j < roomTemplates.length; j++) {
        const roomId = uuidv4();
        const roomTemplate = roomTemplates[j];

        await db.insert(schema.rooms).values({
          id: roomId,
          inspectionId,
          name: roomTemplate.name,
          orderIndex: j,
          createdAt,
        });

        // Add photos to room (using sample images)
        const photoCount = Math.floor(Math.random() * 2) + 1; // 1-2 photos per room
        for (let k = 0; k < photoCount; k++) {
          const photoId = uuidv4();
          const s3Key = `inspections/${inspectionId}/rooms/${roomId}/photos/${photoId}.jpg`;
          const localPath = getRoomImagePath(roomTemplate.imageFile);

          let storageUrl = `${S3_ENDPOINT}/${BUCKET_NAME}/${s3Key}`;
          let fileSize = Math.floor(Math.random() * 5000000) + 1000000;

          // Try to upload real image
          const uploadResult = await uploadImageToS3(localPath, s3Key);
          if (uploadResult) {
            storageUrl = uploadResult.url;
            fileSize = uploadResult.size;
          }

          await db.insert(schema.photos360).values({
            id: photoId,
            roomId,
            storageUrl,
            thumbnailUrl: null,
            capturedAt: createdAt,
            fileSize,
          });

          roomPhotoIds.push(photoId);
        }
      }
    }

    // Create attention points for the property
    const pointCount = Math.floor(Math.random() * 5) + 1;
    for (let i = 0; i < pointCount; i++) {
      const pointId = uuidv4();
      const template = getRandomElement(ATTENTION_POINT_TEMPLATES);
      const descriptionObj = getRandomElement(template.descriptions);
      const roomTemplate = getRandomElement(ROOM_TEMPLATES);

      const statuses = ['OPEN', 'STABLE', 'IMPROVED', 'WORSENED', 'CLOSED'];
      const currentStatus = getRandomElement(statuses);
      const isClosed = currentStatus === 'CLOSED';

      const createdAt = getRandomDate(300);

      await db.insert(schema.attentionPoints).values({
        id: pointId,
        propertyId: property.id,
        roomName: roomTemplate.name,
        category: template.category,
        currentStatus,
        currentDescription: descriptionObj.text,
        isClosed,
        createdAt,
        updatedAt: createdAt,
      });

      // Add some reviews to the attention point
      const reviewCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < reviewCount; j++) {
        const inspectionId = getRandomElement(inspectionIds);
        const statusBefore = j === 0 ? 'OPEN' : getRandomElement(['OPEN', 'STABLE', 'IMPROVED']);
        const statusAfter = getRandomElement(['STABLE', 'IMPROVED', 'WORSENED']);

        const reviewTexts = [
          'Situation inchangee depuis la derniere visite.',
          'Amelioration constatee apres intervention du proprietaire.',
          'Degradation supplementaire observee, a surveiller.',
          'Le probleme persiste malgre les reparations.',
          'Point resolu, aucune action requise.',
        ];

        // Randomly assign some photos from the room to this review
        const reviewPhotoIds: string[] = [];
        if (roomPhotoIds.length > 0 && Math.random() > 0.5) {
          const numPhotos = Math.min(Math.floor(Math.random() * 2) + 1, roomPhotoIds.length);
          for (let p = 0; p < numPhotos; p++) {
            const randomPhotoId = getRandomElement(roomPhotoIds);
            if (!reviewPhotoIds.includes(randomPhotoId)) {
              reviewPhotoIds.push(randomPhotoId);
            }
          }
        }

        await db.insert(schema.pointReviews).values({
          id: uuidv4(),
          pointId,
          inspectionId,
          rawTranscription: getRandomElement(reviewTexts),
          improvedTranscription: null,
          audioDurationSeconds: Math.random() > 0.5 ? Math.floor(Math.random() * 60) + 5 : null,
          statusBefore,
          statusAfter,
          photos360Ids: reviewPhotoIds,
          createdAt: new Date(createdAt.getTime() + j * 86400000),
        });
      }
    }
  }

  console.log('\n-----------------------------------');
  console.log('Seed completed successfully!');
  console.log(`Created ${PROPERTIES.length} properties with inspections and attention points.`);
  console.log(`Uploaded ${uploadedImages.size} unique images to S3/MinIO.`);
  console.log('-----------------------------------\n');

  await pool.end();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
