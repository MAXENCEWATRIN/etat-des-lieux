import { useQueries } from '@tanstack/react-query';
import { inspectionsApi } from '../api/inspections.api';
import { inspectionKeys } from './useInspections';
import type { InspectionListItem } from '@shared/types/inspection.types';

export function useAllInspections(propertyIds: string[]) {
  const queries = useQueries({
    queries: propertyIds.map((propertyId) => ({
      queryKey: inspectionKeys.listByProperty(propertyId),
      queryFn: () => inspectionsApi.getByProperty(propertyId),
      enabled: propertyIds.length > 0,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const error = queries.find((q) => q.error)?.error as Error | null;

  const data: InspectionListItem[] = queries
    .filter((q) => q.data)
    .flatMap((q) => q.data!)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return {
    data,
    isLoading,
    error,
  };
}
