import { useMutation, useQueryClient } from '@tanstack/react-query';
import { signatureApi } from '../api/signature.api';
import { signatureKeys } from './useSignatureStatus';
import type {
  SendSignatureRequestInput,
  CancelSignatureInput,
  ResendSignatureLinkInput,
  SubmitSignatureInput,
} from '@shared/types/signature.types';

export function useSendSignatureRequest(inspectionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendSignatureRequestInput) =>
      signatureApi.sendSignatureRequest(inspectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: signatureKeys.status(inspectionId),
      });
    },
  });
}

export function useCancelSignature(inspectionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CancelSignatureInput) =>
      signatureApi.cancelSignature(inspectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: signatureKeys.status(inspectionId),
      });
    },
  });
}

export function useResendSignatureLink(inspectionId: string) {
  return useMutation({
    mutationFn: (data: ResendSignatureLinkInput) =>
      signatureApi.resendSignatureLink(inspectionId, data),
  });
}

export function useSubmitSignature(token: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SubmitSignatureInput) =>
      signatureApi.submitSignature(token, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: signatureKeys.byToken(token),
      });
    },
  });
}
