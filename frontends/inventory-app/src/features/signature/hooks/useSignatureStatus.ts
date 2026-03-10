import { useQuery } from '@tanstack/react-query';
import { signatureApi } from '../api/signature.api';

export const signatureKeys = {
  all: ['signatures'] as const,
  status: (inspectionId: string) =>
    [...signatureKeys.all, 'status', inspectionId] as const,
  byToken: (token: string) =>
    [...signatureKeys.all, 'token', token] as const,
};

export function useSignatureStatus(inspectionId: string) {
  return useQuery({
    queryKey: signatureKeys.status(inspectionId),
    queryFn: () => signatureApi.getSignatureStatus(inspectionId),
    enabled: !!inspectionId,
    refetchInterval: 30_000,
  });
}
