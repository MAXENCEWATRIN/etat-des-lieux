export interface FurnitureCategoryRef {
  id: string;
  code: string;
  label: string;
  items: FurnitureCatalogItemRef[];
}

export interface FurnitureCatalogItemRef {
  id: string;
  code: string;
  label: string;
}

export interface IFurnitureReferenceRepository {
  findAllCategories(): Promise<FurnitureCategoryRef[]>;
  findCategoryByCode(code: string): Promise<FurnitureCategoryRef | null>;
}

export const FURNITURE_REFERENCE_REPOSITORY = Symbol('IFurnitureReferenceRepository');
