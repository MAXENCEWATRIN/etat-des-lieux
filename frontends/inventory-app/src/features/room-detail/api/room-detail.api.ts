import { apiClient } from '@core/api/client';
import type {
  RoomDetailResponse,
  AudioSegmentResponse,
  FinalizeRoomResponse,
  FreezeRoomResponse,
  ApplyRoomElementsPayload,
  ApplyRoomElementsResponse,
} from '@shared/types';

export const roomDetailApi = {
  getRoomDetail: async (inspectionId: string, roomId: string): Promise<RoomDetailResponse> => {
    const response = await apiClient.get<RoomDetailResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}`
    );
    return response.data;
  },

  createAudioSegment: async (
    inspectionId: string,
    roomId: string,
    roomName: string,
    audioBlob: Blob
  ): Promise<AudioSegmentResponse> => {
    const formData = new FormData();
    // Ne pas fixer Content-Type manuellement — Axios gère multipart/form-data + boundary
    formData.append('audio', audioBlob);
    formData.append('roomName', roomName);
    const response = await apiClient.post<AudioSegmentResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}/audio-segments`,
      formData
    );
    return response.data;
  },

  finalizeRoom: async (inspectionId: string, roomId: string): Promise<FinalizeRoomResponse> => {
    const response = await apiClient.post<FinalizeRoomResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}/finalize`
    );
    return response.data;
  },

  freezeRoom: async (inspectionId: string, roomId: string): Promise<FreezeRoomResponse> => {
    const response = await apiClient.post<FreezeRoomResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}/freeze`
    );
    return response.data;
  },

  cancelRoomFinalize: async (inspectionId: string, roomId: string): Promise<void> => {
    await apiClient.post(`/inspections/${inspectionId}/rooms/${roomId}/cancel-finalize`);
  },

  applyRoomElements: async (
    inspectionId: string,
    roomId: string,
    payload: ApplyRoomElementsPayload,
  ): Promise<ApplyRoomElementsResponse> => {
    const response = await apiClient.post<ApplyRoomElementsResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}/apply-elements`,
      payload,
    );
    return response.data;
  },
};
