export interface ElementNature {
  id: string;
  code: string;
  label: string;
  types: ElementType[];
}

export interface ElementType {
  id: string;
  code: string;
  label: string;
}

export type ElementCondition = 'BON' | 'USAGE' | 'DEGRADE' | 'HORS_SERVICE' | 'NON_VERIFIE';

export interface ElementPhoto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface RoomElement {
  id: string;
  inspectionId: string;
  roomId: string;
  natureCode: string;
  natureLabel: string;
  typeCode: string;
  typeLabel: string;
  condition: ElementCondition;
  description: string;
  photos: ElementPhoto[];
  createdAt: string;
  updatedAt: string;
}

export interface ElementsByNatureGroup {
  natureCode: string;
  natureLabel: string;
  elements: RoomElement[];
}

export interface CreateElementPayload {
  inspectionId: string;
  roomId: string;
  natureId: string;
  typeId: string;
  condition: ElementCondition;
  description: string;
}

export interface UpdateElementPayload {
  condition?: ElementCondition;
  description?: string;
}
