import { apiClient } from '@core/api/client';
import type {
  RoomDescription,
  CreateRoomDescriptionResponse,
  UpdateRoomDescriptionInput,
} from '@shared/types/room-description.types';

export const roomDescriptionsApi = {
  create: async (
    inspectionId: string,
    roomId: string,
    data: { audio: File; roomName: string },
  ): Promise<CreateRoomDescriptionResponse> => {
    const formData = new FormData();
    formData.append('audio', data.audio);
    formData.append('roomName', data.roomName);

    const response = await apiClient.post<CreateRoomDescriptionResponse>(
      `/room-descriptions/inspections/${inspectionId}/rooms/${roomId}`,
      formData,
    );
    return response.data;
  },

  getByInspection: async (inspectionId: string): Promise<RoomDescription[]> => {
    const response = await apiClient.get<RoomDescription[]>(
      `/room-descriptions/inspections/${inspectionId}`,
    );
    return response.data;
  },

  getByProperty: async (propertyId: string): Promise<RoomDescription[]> => {
    const response = await apiClient.get<RoomDescription[]>(
      `/room-descriptions/properties/${propertyId}`,
    );
    return response.data;
  },

  update: async (id: string, data: UpdateRoomDescriptionInput): Promise<void> => {
    await apiClient.patch(`/room-descriptions/${id}`, data);
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/room-descriptions/${id}`);
  },
};
