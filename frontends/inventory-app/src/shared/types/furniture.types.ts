export interface FurnitureCategory {
  id: string;
  code: string;
  label: string;
  items: FurnitureCatalogItem[];
}

export interface FurnitureCatalogItem {
  id: string;
  code: string;
  label: string;
}

export type FurnitureCondition =
  | 'BON'
  | 'USAGE'
  | 'DEGRADE'
  | 'HORS_SERVICE'
  | 'ABSENT'
  | 'NON_VERIFIE';

export interface PropertyFurnitureItem {
  id: string;
  propertyId: string;
  roomType: string;
  roomIndex: number;
  catalogItemId: string | null;
  customLabel: string | null;
  categoryCode: string;
  categoryLabel: string;
  itemCode: string;
  itemLabel: string;
  expectedQuantity: number;
}

export interface FurnitureItemInput {
  roomType: string;
  roomIndex: number;
  catalogItemId?: string;
  customLabel?: string;
  expectedQuantity: number;
}

export interface FurnitureAssessmentWithDetails {
  id: string;
  furnitureItemId: string;
  inspectionId: string;
  roomId: string;
  observedQuantity: number;
  condition: FurnitureCondition;
  comment: string | null;
  categoryCode: string;
  categoryLabel: string;
  itemCode: string;
  itemLabel: string;
  expectedQuantity: number;
}

export interface UpsertFurnitureAssessmentInput {
  observedQuantity: number;
  condition: FurnitureCondition;
  comment?: string;
}

export interface FurnitureCandidate {
  tempId: string;
  furnitureItemLabel: string;
  categoryCode: string;
  observedQuantity: number;
  condition: string;
  comment: string;
}
