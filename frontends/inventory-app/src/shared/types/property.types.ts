import type { RoomType } from './enums';

export interface PropertyAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface RoomConfig {
  type: RoomType;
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
  id: string;
  address: PropertyAddress;
  propertyType: string;
  surfaceM2: number | null;
  ownerId: string | null;
  roomConfigs: RoomConfig[];
  createdAt: string;
  updatedAt: string;
  floor: string | null;
  apartmentNumber: string | null;
  digicode: string | null;
  buildingNumber: string | null;
  ownerName: string | null;
  energyInfo: EnergyInfo | null;
  keySets: KeySet[];
  isFurnished: boolean;
}

export interface CreatePropertyInput {
  street: string;
  city: string;
  postalCode: string;
  country: string;
  propertyType: string;
  surfaceM2?: number;
  ownerId?: string;
  roomConfigs?: RoomConfig[];
  floor?: string;
  apartmentNumber?: string;
  digicode?: string;
  buildingNumber?: string;
  ownerName?: string;
  isFurnished?: boolean;
}

export interface UpdatePropertyInput {
  street?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  propertyType?: string;
  surfaceM2?: number;
  ownerId?: string;
  roomConfigs?: RoomConfig[];
  floor?: string | null;
  apartmentNumber?: string | null;
  digicode?: string | null;
  buildingNumber?: string | null;
  ownerName?: string | null;
  energyInfo?: EnergyInfo | null;
  keySets?: KeySet[];
  isFurnished?: boolean;
}
