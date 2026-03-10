import { useQuery } from '@tanstack/react-query';
import { signatureApi } from '../api/signature.api';
import { signatureKeys } from './useSignatureStatus';

export function useSignatureByToken(token: string) {
  return useQuery({
    queryKey: signatureKeys.byToken(token),
    queryFn: () => signatureApi.getSignatureByToken(token),
    enabled: !!token,
    retry: (failureCount, error) => {
      // Do not retry on 404 (invalid token) or 410 (expired)
      const apiError = error as { statusCode?: number };
      if (apiError.statusCode === 404 || apiError.statusCode === 410) {
        return false;
      }
      return failureCount < 2;
    },
  });
}
