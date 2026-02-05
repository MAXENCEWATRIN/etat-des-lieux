import { PointStatus, PointCategory } from './enums';

export interface Photo {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface PointReview {
  id: string;
  transcription: string;
  statusBefore: PointStatus;
  statusAfter: PointStatus;
  photos360Ids: string[];
  photos: Photo[];
  createdAt: string;
}

export interface AttentionPoint {
  id: string;
  propertyId: string;
  roomName: string;
  category: PointCategory;
  currentStatus: PointStatus;
  currentDescription: string;
  isClosed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AttentionPointDetail extends AttentionPoint {
  reviews: PointReview[];
  totalReviews: number;
}

export interface CreateAttentionPointInput {
  propertyId: string;
  roomName: string;
  category: PointCategory;
  description: string;
}

export interface ReviewAttentionPointInput {
  inspectionId: string;
  newStatus: PointStatus;
  textInput?: string;
  photos360Ids?: string[];
}

export interface ReviewResponse {
  reviewId: string;
  transcription: string;
  statusBefore: PointStatus;
  statusAfter: PointStatus;
}
