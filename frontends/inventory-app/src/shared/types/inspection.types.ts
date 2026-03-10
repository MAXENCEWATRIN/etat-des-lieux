import { InspectionType, InspectionStatus } from './enums';
import type { ElementsByNatureGroup } from './element.types';
import type { RoomStatus } from './room-detail.types';
import type { FurnitureCondition } from './furniture.types';

export interface Photo360 {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
  capturedAt: string;
}

export interface Room {
  id: string;
  name: string;
  orderIndex: number;
  status: RoomStatus;
  photos360: Photo360[];
  createdAt: string;
}

export interface InspectionListItem {
  id: string;
  propertyId: string;
  type: InspectionType;
  status: InspectionStatus;
  scheduledDate: string | null;
  agentId: string | null;
  roomCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionDetail {
  id: string;
  propertyId: string;
  type: InspectionType;
  status: InspectionStatus;
  scheduledDate: string | null;
  agentId: string | null;
  tenantId: string | null;
  pdfUrl: string | null;
  signedPdfUrl?: string | null;
  tenantEmail?: string | null;
  tenantFirstName?: string | null;
  tenantLastName?: string | null;
  rooms: Room[];
  createdAt: string;
  updatedAt: string;
  canAddRoom?: boolean;
}

export interface CreateInspectionInput {
  propertyId: string;
  type: InspectionType;
  scheduledDate?: string;
}

export interface CreateInspectionResponse {
  inspectionId: string;
}

export interface AddRoomInput {
  name: string;
  orderIndex?: number;
}

export interface AddRoomResponse {
  roomId: string;
  roomName: string;
}

export interface UploadPhotoResponse {
  photoId: string;
  storageUrl: string;
}

export interface GeneratePdfResponse {
  pdfUrl: string;
  inspectionId: string;
}

export interface InspectionReportPhoto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface InspectionReportFurnitureItem {
  furnitureItemId: string;
  label: string;
  categoryLabel: string;
  expectedQuantity: number;
  observedQuantity: number;
  condition: FurnitureCondition;
  comment: string | null;
}

export interface InspectionReportRoom {
  id: string;
  name: string;
  orderIndex: number;
  enrichedConsolidationText: string | null;
  photos360: InspectionReportPhoto[];
  elementsByNature: ElementsByNatureGroup[];
  furnitureItems?: InspectionReportFurnitureItem[];
}

export interface InspectionReport {
  inspectionId: string;
  propertyAddress: string;
  inspectionType: string;
  inspectionDate: string | null;
  globalSummary: string | null;
  rooms: InspectionReportRoom[];
}
