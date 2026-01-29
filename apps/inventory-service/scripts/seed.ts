import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import * as schema from '../src/infrastructure/persistence/drizzle/schema';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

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

const ROOM_TEMPLATES = [
  'Salon',
  'Cuisine',
  'Chambre principale',
  'Chambre 2',
  'Salle de bain',
  'WC',
  'Entree',
  'Couloir',
  'Balcon',
  'Cave',
];

const ATTENTION_POINT_TEMPLATES = [
  {
    category: 'DEGRADATION',
    descriptions: [
      'Fissure visible sur le mur pres de la fenetre',
      'Peinture ecaillee au niveau du plafond',
      'Traces d\'humidite dans le coin de la piece',
      'Parquet abime pres de la porte',
      'Carrelage fele dans la salle de bain',
    ],
  },
  {
    category: 'EQUIPMENT',
    descriptions: [
      'Volet roulant bloque en position mi-haute',
      'Robinet qui goutte dans la cuisine',
      'Prise electrique non fonctionnelle',
      'Interrupteur defaillant',
      'Poignee de porte desserree',
    ],
  },
  {
    category: 'CLEANLINESS',
    descriptions: [
      'Traces de calcaire sur la robinetterie',
      'Joints de carrelage noircis',
      'Moisissure dans les coins de la douche',
      'Taches sur la moquette',
    ],
  },
  {
    category: 'OTHER',
    descriptions: [
      'Odeur persistante dans le placard',
      'Store venitien tordu',
      'Plinthes decollees',
    ],
  },
];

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

async function seed() {
  console.log('Starting seed...');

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
    console.log(`Processing property: ${property.addressStreet}...`);

    // Create 1-3 inspections per property
    const inspectionCount = Math.floor(Math.random() * 3) + 1;
    const inspectionIds: string[] = [];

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
      const roomNames = getRandomSubset(ROOM_TEMPLATES, 3, 7);
      for (let j = 0; j < roomNames.length; j++) {
        const roomId = uuidv4();
        await db.insert(schema.rooms).values({
          id: roomId,
          inspectionId,
          name: roomNames[j],
          orderIndex: j,
          createdAt,
        });

        // Add some placeholder photos (URLs will be fake but structure is correct)
        const photoCount = Math.floor(Math.random() * 3);
        for (let k = 0; k < photoCount; k++) {
          await db.insert(schema.photos360).values({
            id: uuidv4(),
            roomId,
            storageUrl: `http://localhost:9000/inventory-photos/photo-${uuidv4()}.jpg`,
            thumbnailUrl: null,
            capturedAt: createdAt,
            fileSize: Math.floor(Math.random() * 5000000) + 1000000,
          });
        }
      }
    }

    // Create attention points for the property
    const pointCount = Math.floor(Math.random() * 5) + 1;
    for (let i = 0; i < pointCount; i++) {
      const pointId = uuidv4();
      const template = getRandomElement(ATTENTION_POINT_TEMPLATES);
      const description = getRandomElement(template.descriptions);
      const roomName = getRandomElement(ROOM_TEMPLATES);

      const statuses = ['OPEN', 'STABLE', 'IMPROVED', 'WORSENED', 'CLOSED'];
      const currentStatus = getRandomElement(statuses);
      const isClosed = currentStatus === 'CLOSED';

      const createdAt = getRandomDate(300);

      await db.insert(schema.attentionPoints).values({
        id: pointId,
        propertyId: property.id,
        roomName,
        category: template.category,
        currentStatus,
        currentDescription: description,
        isClosed,
        createdAt,
        updatedAt: createdAt,
      });

      // Add some reviews to the attention point
      const reviewCount = Math.floor(Math.random() * 3);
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

        await db.insert(schema.pointReviews).values({
          id: uuidv4(),
          pointId,
          inspectionId,
          rawTranscription: getRandomElement(reviewTexts),
          improvedTranscription: null,
          audioDurationSeconds: Math.random() > 0.5 ? Math.floor(Math.random() * 60) + 5 : null,
          statusBefore,
          statusAfter,
          photos360Ids: [],
          createdAt: new Date(createdAt.getTime() + j * 86400000),
        });
      }
    }
  }

  console.log('Seed completed successfully!');
  console.log(`Created ${PROPERTIES.length} properties with inspections and attention points.`);

  await pool.end();
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
