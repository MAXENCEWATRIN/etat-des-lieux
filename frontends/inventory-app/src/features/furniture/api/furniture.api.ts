import { apiClient } from '@core/api/client';
import type {
  FurnitureCategory,
  PropertyFurnitureItem,
  FurnitureItemInput,
  FurnitureAssessmentWithDetails,
  UpsertFurnitureAssessmentInput,
} from '@shared/types/furniture.types';

export const furnitureApi = {
  getCatalog: async (propertyId: string): Promise<FurnitureCategory[]> => {
    const response = await apiClient.get<FurnitureCategory[]>(
      `/properties/${propertyId}/furniture/catalog`,
    );
    return response.data;
  },

  getPropertyFurniture: async (
    propertyId: string,
  ): Promise<PropertyFurnitureItem[]> => {
    const response = await apiClient.get<PropertyFurnitureItem[]>(
      `/properties/${propertyId}/furniture`,
    );
    return response.data;
  },

  savePropertyFurniture: async (
    propertyId: string,
    items: FurnitureItemInput[],
  ): Promise<void> => {
    await apiClient.put(`/properties/${propertyId}/furniture`, { items });
  },

  getRoomAssessments: async (
    inspectionId: string,
    roomId: string,
  ): Promise<FurnitureAssessmentWithDetails[]> => {
    const response = await apiClient.get<FurnitureAssessmentWithDetails[]>(
      `/inspections/${inspectionId}/rooms/${roomId}/furniture`,
    );
    return response.data;
  },

  upsertAssessment: async (
    inspectionId: string,
    roomId: string,
    furnitureItemId: string,
    input: UpsertFurnitureAssessmentInput,
  ): Promise<FurnitureAssessmentWithDetails> => {
    const response = await apiClient.put<FurnitureAssessmentWithDetails>(
      `/inspections/${inspectionId}/rooms/${roomId}/furniture/${furnitureItemId}`,
      input,
    );
    return response.data;
  },
};
