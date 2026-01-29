import { useQueries } from '@tanstack/react-query';
import { attentionPointsApi } from '../api/attention-points.api';
import { attentionPointKeys } from './useAttentionPoints';
import type { AttentionPoint } from '@shared/types/attention-point.types';

export function useAllAttentionPoints(propertyIds: string[]) {
  const queries = useQueries({
    queries: propertyIds.map((propertyId) => ({
      queryKey: attentionPointKeys.listByProperty(propertyId),
      queryFn: () => attentionPointsApi.getByProperty(propertyId),
      enabled: propertyIds.length > 0,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const error = queries.find((q) => q.error)?.error as Error | null;

  const data: AttentionPoint[] = queries
    .filter((q) => q.data)
    .flatMap((q) => q.data!)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    data,
    isLoading,
    error,
  };
}
