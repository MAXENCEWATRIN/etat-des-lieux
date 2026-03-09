import { PropertyId } from '../identifiers';
import { PropertyAddress } from '../value-objects';

export interface RoomConfig {
  type: string;
  count: number;
}

export interface EnergyInfo {
  heatingType: string | null;
  heatingEnergy: string | null;
  distributionType: string | null;
  lastMaintenanceDate: string | null;
  hotWaterType: string | null;
  waterMeterLocation: string | null;
  waterMeterValue: string | null;
  electricMeterLocation: string | null;
  electricMeterValue: string | null;
  gasMeterLocation: string | null;
  gasMeterValue: string | null;
}

export interface KeySet {
  type: string;
  quantity: number;
  description?: string | null;
}

export interface Property {
  id: PropertyId;
  address: PropertyAddress;
  propertyType: string;
  surfaceM2: number | null;
  ownerId: string | null;
  roomConfigs: RoomConfig[];
  isFurnished: boolean;
  floor: string | null;
  apartmentNumber: string | null;
  digicode: string | null;
  buildingNumber: string | null;
  ownerName: string | null;
  energyInfo: EnergyInfo | null;
  keySets: KeySet[];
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
