import { InspectionStatus, InspectionType, PointStatus } from '@inventory-poc/shared-kernel';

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
  photos360: Photo360Dto[];
  createdAt: Date;
}

export interface PointReviewDto {
  id: string;
  transcription: string;
  statusBefore: PointStatus;
  statusAfter: PointStatus;
  photos360Ids: string[];
  createdAt: Date;
}

export interface AttentionPointDto {
  id: string;
  roomName: string;
  category: string;
  currentStatus: PointStatus;
  currentDescription: string;
  isClosed: boolean;
  reviews: PointReviewDto[];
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
  attentionPoints: AttentionPointDto[];
  createdAt: Date;
  updatedAt: Date;
}
