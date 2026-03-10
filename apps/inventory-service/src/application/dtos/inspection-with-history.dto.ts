import { InspectionStatus, InspectionType } from '@inventory-poc/shared-kernel';

export interface Photo360Dto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
  capturedAt: Date;
}

export interface RoomDto {
  id: string;
  name: string;
  orderIndex: number;
  status: string;
  photos360: Photo360Dto[];
  createdAt: Date;
}

export interface ElementInspectionDto {
  id: string;
  inspectionId: string;
  roomId: string;
  natureCode: string;
  natureLabel: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InspectionWithHistoryDto {
  id: string;
  propertyId: string;
  type: InspectionType;
  status: InspectionStatus;
  scheduledDate: Date | null;
  agentId: string | null;
  tenantId: string | null;
  pdfUrl: string | null;
  rooms: RoomDto[];
  elements: ElementInspectionDto[];
  createdAt: Date;
  updatedAt: Date;
  canAddRoom: boolean;
}
