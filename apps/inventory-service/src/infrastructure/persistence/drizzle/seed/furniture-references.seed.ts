import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../schema';

interface CategoryDefinition {
  code: string;
  label: string;
  displayOrder: number;
  items: { code: string; label: string; displayOrder: number }[];
}

const FURNITURE_CATEGORY_DEFINITIONS: CategoryDefinition[] = [
  {
    code: 'MEUBLES',
    label: 'Meubles',
    displayOrder: 1,
    items: [
      { code: 'LIT', label: 'Lit (cadre)', displayOrder: 1 },
      { code: 'MATELAS', label: 'Matelas', displayOrder: 2 },
      { code: 'SOMMIER', label: 'Sommier', displayOrder: 3 },
      { code: 'TABLE', label: 'Table', displayOrder: 4 },
      { code: 'CHAISE', label: 'Chaise', displayOrder: 5 },
      { code: 'CANAPE', label: 'Canapé', displayOrder: 6 },
      { code: 'FAUTEUIL', label: 'Fauteuil', displayOrder: 7 },
      { code: 'BUREAU', label: 'Bureau', displayOrder: 8 },
      { code: 'TABLE_BASSE', label: 'Table basse', displayOrder: 9 },
      { code: 'TABLE_CHEVET', label: 'Table de chevet', displayOrder: 10 },
      { code: 'COMMODE', label: 'Commode', displayOrder: 11 },
      { code: 'ARMOIRE', label: 'Armoire', displayOrder: 12 },
      { code: 'BIBLIOTHEQUE', label: 'Bibliothèque / Étagère', displayOrder: 13 },
      { code: 'MEUBLE_TV', label: 'Meuble TV', displayOrder: 14 },
      { code: 'BANQUETTE', label: 'Banquette', displayOrder: 15 },
    ],
  },
  {
    code: 'LITERIE',
    label: 'Literie',
    displayOrder: 2,
    items: [
      { code: 'COUETTE', label: 'Couette', displayOrder: 1 },
      { code: 'OREILLER', label: 'Oreiller', displayOrder: 2 },
      { code: 'TRAVERSIN', label: 'Traversin', displayOrder: 3 },
      { code: 'COUVERTURE', label: 'Couverture', displayOrder: 4 },
      { code: 'PROTEGE_MATELAS', label: 'Protège-matelas', displayOrder: 5 },
    ],
  },
  {
    code: 'ELECTROMENAGER_MEUBLE',
    label: 'Électroménager',
    displayOrder: 3,
    items: [
      { code: 'LAVE_LINGE', label: 'Lave-linge', displayOrder: 1 },
      { code: 'SECHE_LINGE', label: 'Sèche-linge', displayOrder: 2 },
      { code: 'ASPIRATEUR', label: 'Aspirateur', displayOrder: 3 },
      { code: 'FER_A_REPASSER', label: 'Fer à repasser', displayOrder: 4 },
      { code: 'TABLE_REPASSAGE', label: 'Table de repassage', displayOrder: 5 },
      { code: 'CAFETIERE', label: 'Cafetière', displayOrder: 6 },
      { code: 'BOUILLOIRE', label: 'Bouilloire', displayOrder: 7 },
      { code: 'GRILLE_PAIN', label: 'Grille-pain', displayOrder: 8 },
    ],
  },
  {
    code: 'VAISSELLE',
    label: 'Vaisselle',
    displayOrder: 4,
    items: [
      { code: 'ASSIETTE_PLATE', label: 'Assiette plate', displayOrder: 1 },
      { code: 'ASSIETTE_CREUSE', label: 'Assiette creuse', displayOrder: 2 },
      { code: 'ASSIETTE_DESSERT', label: 'Assiette à dessert', displayOrder: 3 },
      { code: 'BOL', label: 'Bol', displayOrder: 4 },
      { code: 'TASSE', label: 'Tasse', displayOrder: 5 },
      { code: 'VERRE', label: 'Verre', displayOrder: 6 },
      { code: 'VERRE_VIN', label: 'Verre à vin', displayOrder: 7 },
      { code: 'MUG', label: 'Mug', displayOrder: 8 },
      { code: 'FOURCHETTE', label: 'Fourchette', displayOrder: 9 },
      { code: 'COUTEAU', label: 'Couteau', displayOrder: 10 },
      { code: 'CUILLERE_SOUPE', label: 'Cuillère à soupe', displayOrder: 11 },
      { code: 'CUILLERE_CAFE', label: 'Cuillère à café', displayOrder: 12 },
      { code: 'COUTEAU_CUISINE', label: 'Couteau de cuisine', displayOrder: 13 },
    ],
  },
  {
    code: 'USTENSILES_CUISINE',
    label: 'Ustensiles de cuisine',
    displayOrder: 5,
    items: [
      { code: 'CASSEROLE', label: 'Casserole', displayOrder: 1 },
      { code: 'POELE', label: 'Poêle', displayOrder: 2 },
      { code: 'FAIT_TOUT', label: 'Fait-tout', displayOrder: 3 },
      { code: 'COCOTTE', label: 'Cocotte', displayOrder: 4 },
      { code: 'PLAT_FOUR', label: 'Plat à four', displayOrder: 5 },
      { code: 'SALADIER', label: 'Saladier', displayOrder: 6 },
      { code: 'PASSOIRE', label: 'Passoire', displayOrder: 7 },
      { code: 'SPATULE', label: 'Spatule', displayOrder: 8 },
      { code: 'LOUCHE', label: 'Louche', displayOrder: 9 },
      { code: 'FOUET', label: 'Fouet', displayOrder: 10 },
      { code: 'OUVRE_BOITE', label: 'Ouvre-boîte', displayOrder: 11 },
      { code: 'TIRE_BOUCHON', label: 'Tire-bouchon', displayOrder: 12 },
      { code: 'PLANCHE_DECOUPER', label: 'Planche à découper', displayOrder: 13 },
    ],
  },
  {
    code: 'LINGE',
    label: 'Linge',
    displayOrder: 6,
    items: [
      { code: 'SERVIETTE_BAIN', label: 'Serviette de bain', displayOrder: 1 },
      { code: 'DRAP_HOUSSE', label: 'Drap housse', displayOrder: 2 },
      { code: 'DRAP_PLAT', label: 'Drap plat', displayOrder: 3 },
      { code: 'TAIE_OREILLER', label: "Taie d'oreiller", displayOrder: 4 },
      { code: 'TORCHON', label: 'Torchon', displayOrder: 5 },
      { code: 'NAPPE', label: 'Nappe', displayOrder: 6 },
      { code: 'RIDEAU', label: 'Rideau', displayOrder: 7 },
      { code: 'TAPIS', label: 'Tapis', displayOrder: 8 },
    ],
  },
  {
    code: 'DECORATION',
    label: 'Décoration',
    displayOrder: 7,
    items: [
      { code: 'CADRE_PHOTO', label: 'Cadre / Tableau', displayOrder: 1 },
      { code: 'MIROIR_DECO', label: 'Miroir décoratif', displayOrder: 2 },
      { code: 'VASE', label: 'Vase', displayOrder: 3 },
      { code: 'LAMPE_TABLE', label: 'Lampe de table', displayOrder: 4 },
      { code: 'LAMPE_PIED', label: 'Lampe sur pied', displayOrder: 5 },
      { code: 'HORLOGE', label: 'Horloge', displayOrder: 6 },
      { code: 'COUSSIN', label: 'Coussin', displayOrder: 7 },
    ],
  },
  {
    code: 'ACCESSOIRES',
    label: 'Accessoires',
    displayOrder: 8,
    items: [
      { code: 'POUBELLE', label: 'Poubelle', displayOrder: 1 },
      { code: 'BALAI', label: 'Balai', displayOrder: 2 },
      { code: 'SERPILLERE', label: 'Serpillère', displayOrder: 3 },
      { code: 'SEAU', label: 'Seau', displayOrder: 4 },
      { code: 'ETENDOIR', label: 'Étendoir à linge', displayOrder: 5 },
      { code: 'PAILLASSON', label: 'Paillasson', displayOrder: 6 },
      { code: 'CINTRE', label: 'Cintre', displayOrder: 7 },
      { code: 'PANIER_LINGE', label: 'Panier à linge', displayOrder: 8 },
    ],
  },
  {
    code: 'AUTRE',
    label: 'Autre',
    displayOrder: 99,
    items: [{ code: 'NON_CATALOGUE', label: 'Non catalogué', displayOrder: 1 }],
  },
];

export async function seedFurnitureReferences(db: NodePgDatabase<typeof schema>): Promise<void> {
  for (const categoryDef of FURNITURE_CATEGORY_DEFINITIONS) {
    const [insertedCategory] = await db
      .insert(schema.furnitureCategories)
      .values({
        code: categoryDef.code,
        label: categoryDef.label,
        displayOrder: categoryDef.displayOrder,
      })
      .onConflictDoUpdate({
        target: schema.furnitureCategories.code,
        set: {
          label: categoryDef.label,
          displayOrder: categoryDef.displayOrder,
        },
      })
      .returning({ id: schema.furnitureCategories.id });

    const categoryId = insertedCategory.id;

    for (const itemDef of categoryDef.items) {
      await db
        .insert(schema.furnitureCatalogItems)
        .values({
          categoryId,
          code: itemDef.code,
          label: itemDef.label,
          displayOrder: itemDef.displayOrder,
        })
        .onConflictDoUpdate({
          target: [schema.furnitureCatalogItems.categoryId, schema.furnitureCatalogItems.code],
          set: {
            label: itemDef.label,
            displayOrder: itemDef.displayOrder,
          },
        });
    }
  }
}
