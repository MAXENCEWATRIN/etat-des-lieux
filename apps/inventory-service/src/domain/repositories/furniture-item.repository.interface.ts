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

export interface FurnitureAssessment {
  id: string;
  furnitureItemId: string;
  inspectionId: string;
  roomId: string;
  observedQuantity: number;
  condition: string;
  comment: string | null;
}

export interface FurnitureAssessmentWithRefs extends FurnitureAssessment {
  categoryCode: string;
  categoryLabel: string;
  itemCode: string;
  itemLabel: string;
  expectedQuantity: number;
}

export interface NewFurnitureItem {
  roomType: string;
  roomIndex: number;
  catalogItemId: string | null;
  customLabel: string | null;
  expectedQuantity: number;
}

export interface IFurnitureItemRepository {
  findByProperty(propertyId: string): Promise<PropertyFurnitureItem[]>;
  findByPropertyRoom(
    propertyId: string,
    roomType: string,
    roomIndex: number,
  ): Promise<PropertyFurnitureItem[]>;
  saveItems(propertyId: string, items: NewFurnitureItem[]): Promise<void>;
  deleteByProperty(propertyId: string): Promise<void>;
  findAssessments(inspectionId: string, roomId: string): Promise<FurnitureAssessmentWithRefs[]>;
  upsertAssessment(assessment: Omit<FurnitureAssessment, 'id'>): Promise<FurnitureAssessment>;
}

export const FURNITURE_ITEM_REPOSITORY = Symbol('IFurnitureItemRepository');
