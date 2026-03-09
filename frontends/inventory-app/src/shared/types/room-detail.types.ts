import type { RoomElement } from './element.types';
import type { FurnitureCandidate } from './furniture.types';

export type RoomStatus = 'OPEN' | 'AI_PROCESSING' | 'REVIEWED' | 'FROZEN';

export interface RoomDetailResponse {
  id: string;
  name: string;
  orderIndex: number;
  status: RoomStatus;
  consolidationText: string | null;
  enrichedConsolidationText: string | null;
  photos360: Array<{
    id: string;
    storageUrl: string;
    thumbnailUrl: string | null;
    capturedAt: string;
  }>;
  audioSegments: AudioSegment[];
  elements: RoomElement[];
}

export interface AudioSegment {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
  createdAt: string;
}

export interface AudioSegmentResponse {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
}

export interface ElementCandidate {
  tempId: string;
  roomName: string;
  natureCode: string;
  typeCode: string;
  condition: string;
  description: string;
}

export interface ExistingElementSummary {
  id: string;
  natureCode: string;
  natureLabel: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
}

export interface FinalizeRoomResponse {
  consolidationText: string;
  candidates: ElementCandidate[];
  existingElements: ExistingElementSummary[];
  furnitureCandidates?: FurnitureCandidate[];
}

export interface ApplyElementAction {
  action: 'create' | 'update' | 'delete';
  elementId?: string;
  natureCode?: string;
  typeCode?: string;
  condition?: string;
  description?: string;
}

export interface ApplyRoomElementsPayload {
  elements: ApplyElementAction[];
  consolidationText: string;
}

export interface ApplyRoomElementsResponse {
  createdCount: number;
  updatedCount: number;
  deletedCount: number;
}

export interface FreezeRoomResponse {
  enrichedConsolidationText: string;
}
