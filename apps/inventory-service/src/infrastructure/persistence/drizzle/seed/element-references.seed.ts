import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../schema';

interface NatureDefinition {
  code: string;
  label: string;
  displayOrder: number;
  types: { code: string; label: string; displayOrder: number }[];
}

const ELEMENT_NATURE_DEFINITIONS: NatureDefinition[] = [
  {
    code: 'PORTE',
    label: 'Porte',
    displayOrder: 1,
    types: [
      { code: 'PORTE_ENTREE', label: "Porte d'entrée", displayOrder: 1 },
      { code: 'PORTE_INTERIEURE', label: 'Porte intérieure', displayOrder: 2 },
      { code: 'PORTE_COULISSANTE', label: 'Porte coulissante', displayOrder: 3 },
      { code: 'PORTE_PLACARD', label: 'Porte de placard', displayOrder: 4 },
    ],
  },
  {
    code: 'MUR',
    label: 'Mur',
    displayOrder: 2,
    types: [
      { code: 'MUR_PEINT', label: 'Mur peint', displayOrder: 1 },
      { code: 'MUR_TAPISSE', label: 'Mur tapissé', displayOrder: 2 },
      { code: 'MUR_CARRELAGE', label: 'Mur carrelé', displayOrder: 3 },
      { code: 'MUR_BETON_BRUT', label: 'Mur béton/brut', displayOrder: 4 },
    ],
  },
  {
    code: 'PLINTHE',
    label: 'Plinthe',
    displayOrder: 3,
    types: [
      { code: 'PLINTHE_BOIS', label: 'Plinthe bois', displayOrder: 1 },
      { code: 'PLINTHE_CARRELAGE', label: 'Plinthe carrelage', displayOrder: 2 },
      { code: 'PLINTHE_PVC', label: 'Plinthe PVC', displayOrder: 3 },
    ],
  },
  {
    code: 'LUSTRE',
    label: 'Lustre',
    displayOrder: 4,
    types: [
      { code: 'PLAFONNIER', label: 'Plafonnier', displayOrder: 1 },
      { code: 'LUSTRE', label: 'Lustre', displayOrder: 2 },
      { code: 'SUSPENSION', label: 'Suspension', displayOrder: 3 },
      { code: 'SPOT_ENCASTRE', label: 'Spot encastré', displayOrder: 4 },
    ],
  },
  {
    code: 'PARQUET',
    label: 'Parquet',
    displayOrder: 5,
    types: [
      { code: 'PARQUET_MASSIF', label: 'Parquet massif', displayOrder: 1 },
      { code: 'PARQUET_STRATIFIE', label: 'Parquet stratifié', displayOrder: 2 },
      { code: 'PARQUET_FLOTTANT', label: 'Parquet flottant', displayOrder: 3 },
    ],
  },
  {
    code: 'CARRELAGE',
    label: 'Carrelage',
    displayOrder: 6,
    types: [
      { code: 'CARRELAGE_SOL', label: 'Carrelage sol', displayOrder: 1 },
      { code: 'CARRELAGE_MURAL', label: 'Carrelage mural', displayOrder: 2 },
      { code: 'FAIENCE', label: 'Faïence', displayOrder: 3 },
    ],
  },
  {
    code: 'EVIER',
    label: 'Évier',
    displayOrder: 7,
    types: [
      { code: 'EVIER_SIMPLE', label: 'Évier simple', displayOrder: 1 },
      { code: 'EVIER_DOUBLE', label: 'Évier double', displayOrder: 2 },
      { code: 'EVIER_INOX', label: 'Évier inox', displayOrder: 3 },
      { code: 'EVIER_CERAMIQUE', label: 'Évier céramique', displayOrder: 4 },
    ],
  },
  {
    code: 'MEUBLE',
    label: 'Meuble',
    displayOrder: 8,
    types: [
      { code: 'MEUBLE_CUISINE', label: 'Meuble cuisine', displayOrder: 1 },
      { code: 'MEUBLE_SALLE_DE_BAIN', label: 'Meuble salle de bain', displayOrder: 2 },
      { code: 'MEUBLE_RANGEMENT', label: 'Meuble de rangement', displayOrder: 3 },
    ],
  },
  {
    code: 'PLAFOND',
    label: 'Plafond',
    displayOrder: 9,
    types: [
      { code: 'PLAFOND_PEINT', label: 'Plafond peint', displayOrder: 1 },
      { code: 'FAUX_PLAFOND', label: 'Faux-plafond', displayOrder: 2 },
      { code: 'PLAFOND_POUTRES', label: 'Plafond poutres', displayOrder: 3 },
    ],
  },
  {
    code: 'OUVRANT',
    label: 'Ouvrant',
    displayOrder: 10,
    types: [
      { code: 'FENETRE', label: 'Fenêtre', displayOrder: 1 },
      { code: 'PORTE_FENETRE', label: 'Porte-fenêtre', displayOrder: 2 },
      { code: 'VELUX', label: 'Velux', displayOrder: 3 },
      { code: 'BAIE_VITREE', label: 'Baie vitrée', displayOrder: 4 },
      { code: 'VOLET_ROULANT', label: 'Volet roulant', displayOrder: 5 },
      { code: 'VOLET_BATTANT', label: 'Volet battant', displayOrder: 6 },
      { code: 'STORE', label: 'Store', displayOrder: 7 },
    ],
  },
  {
    code: 'ELECTRICITE',
    label: 'Électricité',
    displayOrder: 11,
    types: [
      { code: 'INTERRUPTEUR', label: 'Interrupteur', displayOrder: 1 },
      { code: 'PRISE', label: 'Prise', displayOrder: 2 },
      { code: 'MULTIPRISE', label: 'Multiprise', displayOrder: 3 },
      { code: 'TABLEAU_ELECTRIQUE', label: 'Tableau électrique', displayOrder: 4 },
    ],
  },
  {
    code: 'CHAUFFAGE',
    label: 'Chauffage',
    displayOrder: 12,
    types: [
      { code: 'RADIATEUR', label: 'Radiateur', displayOrder: 1 },
      { code: 'CONVECTEUR', label: 'Convecteur', displayOrder: 2 },
      { code: 'PLANCHER_CHAUFFANT', label: 'Plancher chauffant', displayOrder: 3 },
      { code: 'CHAUDIERE', label: 'Chaudière', displayOrder: 4 },
      { code: 'THERMOSTAT', label: 'Thermostat', displayOrder: 5 },
    ],
  },
  {
    code: 'PLACARD',
    label: 'Placard',
    displayOrder: 13,
    types: [
      { code: 'PLACARD_MURAL', label: 'Placard mural', displayOrder: 1 },
      { code: 'DRESSING', label: 'Dressing', displayOrder: 2 },
      { code: 'ETAGERES_INTEGREES', label: 'Étagères intégrées', displayOrder: 3 },
    ],
  },
  {
    code: 'ACCESSOIRE_SDB_EAU',
    label: 'Accessoire salle de bain',
    displayOrder: 14,
    types: [
      { code: 'MIROIR', label: 'Miroir', displayOrder: 1 },
      { code: 'PORTE_SERVIETTE', label: 'Porte-serviette', displayOrder: 2 },
      { code: 'PARE_DOUCHE', label: 'Pare-douche', displayOrder: 3 },
    ],
  },
  {
    code: 'PLOMBERIE_SDB',
    label: 'Plomberie salle de bain',
    displayOrder: 15,
    types: [
      { code: 'BAIGNOIRE', label: 'Baignoire', displayOrder: 1 },
      { code: 'LAVABO_VASQUE', label: 'Lavabo/Vasque', displayOrder: 2 },
      { code: 'DOUCHE_BAC', label: 'Douche bac', displayOrder: 3 },
      { code: 'DOUCHE_ITALIENNE', label: 'Douche italienne', displayOrder: 4 },
      { code: 'ROBINETTERIE', label: 'Robinetterie', displayOrder: 5 },
      { code: 'SIPHON', label: 'Siphon', displayOrder: 6 },
      { code: 'BONDE', label: 'Bonde', displayOrder: 7 },
      { code: 'JOINT_SILICONE', label: 'Joint silicone', displayOrder: 8 },
      { code: 'FLEXIBLE', label: 'Flexible', displayOrder: 9 },
      { code: 'POMMEAU_DE_DOUCHE', label: 'Pommeau de douche', displayOrder: 10 },
    ],
  },
  {
    code: 'WC',
    label: 'WC',
    displayOrder: 16,
    types: [
      { code: 'CUVETTE', label: 'Cuvette', displayOrder: 1 },
      { code: 'ABATTANT', label: 'Abattant', displayOrder: 2 },
      { code: 'CHASSE_EAU', label: "Chasse d'eau", displayOrder: 3 },
      { code: 'LAVE_MAINS', label: 'Lave-mains', displayOrder: 4 },
    ],
  },
  {
    code: 'CHEMINEE',
    label: 'Cheminée',
    displayOrder: 17,
    types: [
      { code: 'CHEMINEE_DECORATIVE', label: 'Cheminée décorative', displayOrder: 1 },
      { code: 'CHEMINEE_FONCTIONNELLE', label: 'Cheminée fonctionnelle', displayOrder: 2 },
      { code: 'INSERT', label: 'Insert', displayOrder: 3 },
      { code: 'POELE', label: 'Poêle', displayOrder: 4 },
    ],
  },
  {
    code: 'ESCALIER',
    label: 'Escalier',
    displayOrder: 18,
    types: [
      { code: 'ESCALIER_BOIS', label: 'Escalier bois', displayOrder: 1 },
      { code: 'ESCALIER_BETON', label: 'Escalier béton', displayOrder: 2 },
      { code: 'ESCALIER_METAL', label: 'Escalier métal', displayOrder: 3 },
      { code: 'RAMPE', label: 'Rampe/Main courante', displayOrder: 4 },
    ],
  },
  {
    code: 'VENTILATION',
    label: 'Ventilation',
    displayOrder: 19,
    types: [
      { code: 'VMC', label: 'VMC', displayOrder: 1 },
      { code: 'BOUCHE_AERATION', label: "Bouche d'aération", displayOrder: 2 },
      { code: 'HOTTE', label: 'Hotte aspirante', displayOrder: 3 },
    ],
  },
  {
    code: 'ELECTROMENAGER',
    label: 'Électroménager',
    displayOrder: 20,
    types: [
      { code: 'PLAQUE_CUISSON', label: 'Plaque de cuisson', displayOrder: 1 },
      { code: 'FOUR', label: 'Four', displayOrder: 2 },
      { code: 'LAVE_VAISSELLE', label: 'Lave-vaisselle', displayOrder: 3 },
      { code: 'REFRIGERATEUR', label: 'Réfrigérateur', displayOrder: 4 },
      { code: 'MICRO_ONDES', label: 'Micro-ondes', displayOrder: 5 },
    ],
  },
  {
    code: 'BALCON_TERRASSE',
    label: 'Balcon/Terrasse',
    displayOrder: 21,
    types: [
      { code: 'GARDE_CORPS', label: 'Garde-corps', displayOrder: 1 },
      { code: 'DALLE_EXTERIEURE', label: 'Dalle extérieure', displayOrder: 2 },
      { code: 'JARDINIERE', label: 'Jardinière', displayOrder: 3 },
    ],
  },
  {
    code: 'AUTRE',
    label: 'Autre',
    displayOrder: 99,
    types: [{ code: 'NON_CLASSE', label: 'Non classé', displayOrder: 1 }],
  },
];

export async function seedElementReferences(db: NodePgDatabase<typeof schema>): Promise<void> {
  for (const natureDef of ELEMENT_NATURE_DEFINITIONS) {
    const [insertedNature] = await db
      .insert(schema.elementNatures)
      .values({
        code: natureDef.code,
        label: natureDef.label,
        displayOrder: natureDef.displayOrder,
      })
      .onConflictDoUpdate({
        target: schema.elementNatures.code,
        set: {
          label: natureDef.label,
          displayOrder: natureDef.displayOrder,
        },
      })
      .returning({ id: schema.elementNatures.id });

    const natureId = insertedNature.id;

    for (const typeDef of natureDef.types) {
      await db
        .insert(schema.elementTypes)
        .values({
          natureId,
          code: typeDef.code,
          label: typeDef.label,
          displayOrder: typeDef.displayOrder,
        })
        .onConflictDoUpdate({
          target: [schema.elementTypes.natureId, schema.elementTypes.code],
          set: {
            label: typeDef.label,
            displayOrder: typeDef.displayOrder,
          },
        });
    }
  }
}
