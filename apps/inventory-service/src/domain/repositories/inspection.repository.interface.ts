import { InspectionId, PropertyId } from '../identifiers';
import { InventoryInspection } from '../aggregates';

export interface IInspectionRepository {
  findById(id: InspectionId): Promise<InventoryInspection | null>;
  findByPropertyId(propertyId: PropertyId): Promise<InventoryInspection[]>;
  save(inspection: InventoryInspection): Promise<void>;
  delete(id: InspectionId): Promise<boolean>;
}

export const INSPECTION_REPOSITORY = Symbol('IInspectionRepository');
