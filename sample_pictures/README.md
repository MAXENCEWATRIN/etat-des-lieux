# Sample Pictures for Seed Data

Ce dossier contient les images utilisées par le script `db:seed` pour peupler la base de données avec des cas de test réalistes.

## Structure

```
sample_pictures/
├── rooms/                    # Photos de pièces (pour les inspections)
│   ├── salon.jpg
│   ├── cuisine.jpg
│   ├── chambre.jpg
│   ├── salle_de_bain.jpg
│   ├── entree.jpg
│   ├── couloir.jpg
│   ├── balcon.jpg
│   └── wc.jpg
│
└── attention_points/         # Photos de points d'attention
    ├── degradation/
    │   ├── fissure_mur.jpg
    │   ├── peinture_ecaillee.jpg
    │   └── humidite.jpg
    ├── equipment/
    │   ├── prise_electrique.jpg
    │   ├── robinet.jpg
    │   └── volet.jpg
    ├── cleanliness/
    │   ├── moisissure.jpg
    │   └── calcaire.jpg
    └── other/
        └── plinthe.jpg
```

## Utilisation

Le script de seed (`npm run db:seed` depuis `apps/inventory-service`) :
1. Lit les images de ce dossier
2. Les upload vers MinIO/S3
3. Référence les URLs réelles dans la base de données

## Images par défaut

Si aucune image n'est présente, le script peut télécharger des images placeholder depuis des sources libres de droits (Unsplash, Picsum).

Pour utiliser vos propres images :
1. Ajoutez vos images JPEG dans les sous-dossiers appropriés
2. Respectez les noms de fichiers ou le mapping défini dans `seed.ts`
3. Relancez `npm run db:seed`

## Sources d'images libres de droits

- [Unsplash](https://unsplash.com) - Photos haute qualité gratuites
- [Pexels](https://pexels.com) - Photos et vidéos gratuites
- [Pixabay](https://pixabay.com) - Images libres de droits
