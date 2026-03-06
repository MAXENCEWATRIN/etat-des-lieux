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
  currentAttentionPoints: RoomAttentionPoint[];
  historicalAttentionPoints: HistoricalInspectionPoints[];
}

export interface AudioSegment {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
  createdAt: string;
}

export interface RoomAttentionPoint {
  id: string;
  category: string;
  currentDescription: string;
  currentStatus: string;
  isClosed: boolean;
  roomName: string;
  createdAt: string;
  updatedAt: string;
}

export interface HistoricalInspectionPoints {
  inspectionId: string;
  inspectionDate: string | null;
  inspectionType: string;
  points: RoomAttentionPoint[];
}

export interface AudioSegmentResponse {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
}

export interface FinalizeRoomResponse {
  consolidationText: string;
  attentionPoints: Array<{
    id: string;
    category: string;
    description: string;
    status: string;
  }>;
}

export interface FreezeRoomResponse {
  enrichedConsolidationText: string;
}
