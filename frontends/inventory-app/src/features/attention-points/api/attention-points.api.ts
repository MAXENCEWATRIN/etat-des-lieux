import { apiClient } from '@core/api/client';
import type {
  AttentionPoint,
  AttentionPointDetail,
  CreateAttentionPointInput,
  ReviewAttentionPointInput,
  ReviewResponse,
} from '@shared/types/attention-point.types';

export const attentionPointsApi = {
  getByProperty: async (propertyId: string): Promise<AttentionPoint[]> => {
    const response = await apiClient.get<AttentionPoint[]>(
      `/attention-points/property/${propertyId}`
    );
    return response.data;
  },

  getOpenByProperty: async (propertyId: string): Promise<AttentionPoint[]> => {
    const response = await apiClient.get<AttentionPoint[]>(
      `/attention-points/property/${propertyId}/open`
    );
    return response.data;
  },

  getById: async (id: string): Promise<AttentionPointDetail> => {
    const response = await apiClient.get<AttentionPointDetail>(
      `/attention-points/${id}`
    );
    return response.data;
  },

  create: async (data: CreateAttentionPointInput): Promise<AttentionPoint> => {
    const response = await apiClient.post<AttentionPoint>(
      '/attention-points',
      data
    );
    return response.data;
  },

  review: async (
    id: string,
    data: ReviewAttentionPointInput
  ): Promise<ReviewResponse> => {
    const response = await apiClient.post<ReviewResponse>(
      `/attention-points/${id}/review`,
      data
    );
    return response.data;
  },

  reviewWithAudio: async (
    id: string,
    data: {
      audio: File;
      inspectionId: string;
      newStatus: string;
      photos360Ids?: string[];
    }
  ): Promise<ReviewResponse> => {
    const formData = new FormData();
    formData.append('audio', data.audio);
    formData.append('inspectionId', data.inspectionId);
    formData.append('newStatus', data.newStatus);
    if (data.photos360Ids?.length) {
      formData.append('photos360Ids', data.photos360Ids.join(','));
    }

    const response = await apiClient.post<ReviewResponse>(
      `/attention-points/${id}/review/audio`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};
