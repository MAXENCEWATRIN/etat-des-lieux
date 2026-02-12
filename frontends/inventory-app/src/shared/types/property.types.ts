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

export interface Property {
  id: string;
  address: PropertyAddress;
  propertyType: string;
  surfaceM2: number | null;
  ownerId: string | null;
  roomConfigs: RoomConfig[];
  createdAt: string;
  updatedAt: string;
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
}
