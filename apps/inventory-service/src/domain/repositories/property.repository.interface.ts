import { PropertyId } from '../identifiers';
import { PropertyAddress } from '../value-objects';

export interface RoomConfig {
  type: string;
  count: number;
}

export interface Property {
  id: PropertyId;
  address: PropertyAddress;
  propertyType: string;
  surfaceM2: number | null;
  ownerId: string | null;
  roomConfigs: RoomConfig[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPropertyRepository {
  findById(id: PropertyId): Promise<Property | null>;
  findAll(): Promise<Property[]>;
  save(property: Property): Promise<void>;
  delete(id: PropertyId): Promise<boolean>;
}

export const PROPERTY_REPOSITORY = Symbol('IPropertyRepository');
