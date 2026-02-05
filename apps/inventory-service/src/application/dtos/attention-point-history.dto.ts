import { PointStatus, PointCategory } from '@inventory-poc/shared-kernel';

export interface PhotoDto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface ReviewHistoryDto {
  id: string;
  transcription: string;
  statusBefore: PointStatus;
  statusAfter: PointStatus;
  photos360Ids: string[];
  photos: PhotoDto[];
  createdAt: Date;
}

export interface AttentionPointHistoryDto {
  id: string;
  propertyId: string;
  roomName: string;
  category: PointCategory;
  currentStatus: PointStatus;
  currentDescription: string;
  isClosed: boolean;
  reviews: ReviewHistoryDto[];
  totalReviews: number;
  createdAt: Date;
  updatedAt: Date;
}
