import { apiClient } from '@core/api/client';
import type {
  SendSignatureRequestInput,
  SendSignatureRequestResponse,
  SignatureStatusResponse,
  CancelSignatureInput,
  ResendSignatureLinkInput,
  PublicSignatureData,
  SubmitSignatureInput,
  SubmitSignatureResponse,
} from '@shared/types/signature.types';

export const signatureApi = {
  sendSignatureRequest: async (
    inspectionId: string,
    data: SendSignatureRequestInput
  ): Promise<SendSignatureRequestResponse> => {
    const response = await apiClient.post<SendSignatureRequestResponse>(
      `/inspections/${inspectionId}/signature/send`,
      data
    );
    return response.data;
  },

  getSignatureStatus: async (
    inspectionId: string
  ): Promise<SignatureStatusResponse> => {
    const response = await apiClient.get<SignatureStatusResponse>(
      `/inspections/${inspectionId}/signature/status`
    );
    return response.data;
  },

  cancelSignature: async (
    inspectionId: string,
    data: CancelSignatureInput
  ): Promise<void> => {
    await apiClient.post(`/inspections/${inspectionId}/signature/cancel`, data);
  },

  resendSignatureLink: async (
    inspectionId: string,
    data: ResendSignatureLinkInput
  ): Promise<void> => {
    await apiClient.post(`/inspections/${inspectionId}/signature/resend`, data);
  },

  getSignatureByToken: async (token: string): Promise<PublicSignatureData> => {
    const response = await apiClient.get<PublicSignatureData>(
      `/signatures/${token}`
    );
    return response.data;
  },

  submitSignature: async (
    token: string,
    data: SubmitSignatureInput
  ): Promise<SubmitSignatureResponse> => {
    const response = await apiClient.post<SubmitSignatureResponse>(
      `/signatures/${token}/sign`,
      data
    );
    return response.data;
  },
};
