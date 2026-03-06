import { apiClient } from '@core/api/client';
import type {
  InspectionListItem,
  InspectionDetail,
  CreateInspectionInput,
  CreateInspectionResponse,
  AddRoomInput,
  AddRoomResponse,
  UploadPhotoResponse,
  GeneratePdfInput,
  GeneratePdfResponse,
  InspectionReport,
} from '@shared/types/inspection.types';

export const inspectionsApi = {
  getByProperty: async (propertyId: string): Promise<InspectionListItem[]> => {
    const response = await apiClient.get<InspectionListItem[]>(
      `/inspections/property/${propertyId}`
    );
    return response.data;
  },

  getById: async (id: string): Promise<InspectionDetail> => {
    const response = await apiClient.get<InspectionDetail>(`/inspections/${id}`);
    return response.data;
  },

  create: async (data: CreateInspectionInput): Promise<CreateInspectionResponse> => {
    const response = await apiClient.post<CreateInspectionResponse>('/inspections', data);
    return response.data;
  },

  addRoom: async (
    inspectionId: string,
    data: AddRoomInput
  ): Promise<AddRoomResponse> => {
    const response = await apiClient.post<AddRoomResponse>(
      `/inspections/${inspectionId}/rooms`,
      data
    );
    return response.data;
  },

  uploadPhoto: async (
    inspectionId: string,
    roomId: string,
    file: File
  ): Promise<UploadPhotoResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<UploadPhotoResponse>(
      `/inspections/${inspectionId}/rooms/${roomId}/photos`,
      formData,
    );
    return response.data;
  },

  complete: async (id: string): Promise<void> => {
    await apiClient.post(`/inspections/${id}/complete`);
  },

  generatePdf: async (
    inspectionId: string,
    data?: GeneratePdfInput
  ): Promise<GeneratePdfResponse> => {
    const response = await apiClient.post<GeneratePdfResponse>(
      `/inspections/${inspectionId}/generate-pdf`,
      data ?? {}
    );
    return response.data;
  },

  getReport: async (inspectionId: string): Promise<InspectionReport> => {
    const response = await apiClient.get<InspectionReport>(
      `/inspections/${inspectionId}/report`
    );
    return response.data;
  },
};
