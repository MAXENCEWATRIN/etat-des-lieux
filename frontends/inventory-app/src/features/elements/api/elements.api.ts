import { apiClient } from '@core/api/client';
import type {
  ElementNature,
  RoomElement,
  ElementsByNatureGroup,
  CreateElementPayload,
  UpdateElementPayload,
} from '@shared/types/element.types';

export const elementsApi = {
  getReferences: async (): Promise<{ natures: ElementNature[] }> => {
    const response = await apiClient.get<ElementNature[]>(
      '/elements/references/natures'
    );
    return { natures: response.data };
  },

  getElementsByRoom: async (
    inspectionId: string,
    roomId: string
  ): Promise<{ elements: RoomElement[] }> => {
    const response = await apiClient.get<RoomElement[]>(
      `/elements/inspection/${inspectionId}/room/${roomId}`
    );
    return { elements: response.data };
  },

  getElementsByRoomByNature: async (
    inspectionId: string,
    roomId: string
  ): Promise<{ elementsByNature: ElementsByNatureGroup[] }> => {
    const response = await apiClient.get<ElementsByNatureGroup[]>(
      `/elements/inspection/${inspectionId}/room/${roomId}/by-nature`
    );
    return { elementsByNature: response.data };
  },

  createElement: async (payload: CreateElementPayload): Promise<RoomElement> => {
    const response = await apiClient.post<RoomElement>('/elements', payload);
    return response.data;
  },

  updateElement: async (id: string, payload: UpdateElementPayload): Promise<RoomElement> => {
    const response = await apiClient.patch<RoomElement>(`/elements/${id}`, payload);
    return response.data;
  },

  deleteElement: async (id: string): Promise<void> => {
    await apiClient.delete(`/elements/${id}`);
  },

  uploadElementPhoto: async (
    elementId: string,
    file: File
  ): Promise<{ photoId: string; storageUrl: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<{ photoId: string; storageUrl: string }>(
      `/elements/${elementId}/photos`,
      formData
    );
    return response.data;
  },
};
