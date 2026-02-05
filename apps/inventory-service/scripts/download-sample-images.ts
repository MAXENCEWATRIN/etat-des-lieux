/**
 * Script to download sample images for the seed data.
 * Uses Picsum.photos for reliable, free placeholder images.
 *
 * Run: npm run db:download-images
 */

import * as fs from 'fs';
import * as path from 'path';
import * as https from 'https';

const SAMPLE_PICTURES_DIR = path.resolve(__dirname, '../../../sample_pictures');

// Room images configuration
// Using different Picsum image IDs for variety
const ROOM_IMAGES: Record<string, { id: number; seed: string }> = {
  'salon': { id: 1, seed: 'livingroom' },
  'cuisine': { id: 2, seed: 'kitchen' },
  'chambre': { id: 3, seed: 'bedroom' },
  'chambre_2': { id: 4, seed: 'bedroom2' },
  'salle_de_bain': { id: 5, seed: 'bathroom' },
  'entree': { id: 6, seed: 'entrance' },
  'couloir': { id: 7, seed: 'hallway' },
  'balcon': { id: 8, seed: 'balcony' },
  'wc': { id: 9, seed: 'toilet' },
  'cave': { id: 10, seed: 'cellar' },
};

// Attention point images by category
const ATTENTION_POINT_IMAGES: Record<string, Record<string, { id: number; seed: string }>> = {
  degradation: {
    'fissure_mur': { id: 11, seed: 'crack' },
    'peinture_ecaillee': { id: 12, seed: 'paint' },
    'humidite': { id: 13, seed: 'humidity' },
    'parquet_abime': { id: 14, seed: 'floor' },
  },
  equipment: {
    'prise_electrique': { id: 15, seed: 'outlet' },
    'robinet': { id: 16, seed: 'faucet' },
    'volet': { id: 17, seed: 'shutter' },
    'interrupteur': { id: 18, seed: 'switch' },
  },
  cleanliness: {
    'moisissure': { id: 19, seed: 'mold' },
    'calcaire': { id: 20, seed: 'limescale' },
    'joints_noircis': { id: 21, seed: 'grout' },
  },
  other: {
    'plinthe': { id: 22, seed: 'baseboard' },
    'store': { id: 23, seed: 'blinds' },
  },
};

function downloadImage(seed: string, destPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(destPath)) {
      console.log(`  [skip] ${path.basename(destPath)} (already exists)`);
      resolve();
      return;
    }

    // Picsum provides consistent images based on seed
    const url = `https://picsum.photos/seed/${seed}/800/600`;

    const makeRequest = (requestUrl: string, redirectCount = 0) => {
      if (redirectCount > 5) {
        reject(new Error('Too many redirects'));
        return;
      }

      const protocol = requestUrl.startsWith('https') ? https : require('http');

      protocol.get(requestUrl, (response: any) => {
        // Handle redirects (Picsum redirects to the actual image)
        if (response.statusCode === 301 || response.statusCode === 302) {
          const redirectUrl = response.headers.location;
          if (redirectUrl) {
            makeRequest(redirectUrl, redirectCount + 1);
          } else {
            reject(new Error('Redirect without location header'));
          }
          return;
        }

        if (response.statusCode !== 200) {
          reject(new Error(`HTTP ${response.statusCode}`));
          return;
        }

        const file = fs.createWriteStream(destPath);
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`  [done] ${path.basename(destPath)}`);
          resolve();
        });
        file.on('error', (err: Error) => {
          fs.unlink(destPath, () => {});
          reject(err);
        });
      }).on('error', (err: Error) => {
        fs.unlink(destPath, () => {});
        reject(err);
      });
    };

    makeRequest(url);
  });
}

async function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function downloadAllImages() {
  console.log('===========================================');
  console.log('Downloading sample images for POC seed data');
  console.log('===========================================\n');

  // Ensure directories exist
  const roomsDir = path.join(SAMPLE_PICTURES_DIR, 'rooms');
  fs.mkdirSync(roomsDir, { recursive: true });

  // Download room images
  console.log('Room images (sample_pictures/rooms/):');
  for (const [name, config] of Object.entries(ROOM_IMAGES)) {
    const destPath = path.join(roomsDir, `${name}.jpg`);
    try {
      await downloadImage(config.seed, destPath);
      await sleep(200); // Rate limiting
    } catch (error) {
      console.error(`  [fail] ${name}: ${error}`);
    }
  }

  // Download attention point images
  console.log('\nAttention point images:');
  for (const [category, images] of Object.entries(ATTENTION_POINT_IMAGES)) {
    const categoryDir = path.join(SAMPLE_PICTURES_DIR, 'attention_points', category);
    fs.mkdirSync(categoryDir, { recursive: true });

    console.log(`\n  ${category}/`);
    for (const [name, config] of Object.entries(images)) {
      const destPath = path.join(categoryDir, `${name}.jpg`);
      try {
        await downloadImage(config.seed, destPath);
        await sleep(200); // Rate limiting
      } catch (error) {
        console.error(`    [fail] ${name}: ${error}`);
      }
    }
  }

  console.log('\n===========================================');
  console.log('Done! Sample images are ready.');
  console.log('Run: npm run db:seed to populate the database');
  console.log('===========================================\n');
}

downloadAllImages().catch((error) => {
  console.error('Download failed:', error);
  process.exit(1);
});
