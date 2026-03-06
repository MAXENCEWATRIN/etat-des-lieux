import { useQuery } from '@tanstack/react-query';
import { inspectionsApi } from '../api/inspections.api';

export const inspectionKeys = {
  all: ['inspections'] as const,
  lists: () => [...inspectionKeys.all, 'list'] as const,
  listByProperty: (propertyId: string) => [...inspectionKeys.lists(), propertyId] as const,
  details: () => [...inspectionKeys.all, 'detail'] as const,
  detail: (id: string) => [...inspectionKeys.details(), id] as const,
  reports: () => [...inspectionKeys.all, 'report'] as const,
  report: (id: string) => [...inspectionKeys.reports(), id] as const,
};

export function useInspections(propertyId: string) {
  return useQuery({
    queryKey: inspectionKeys.listByProperty(propertyId),
    queryFn: () => inspectionsApi.getByProperty(propertyId),
    enabled: !!propertyId,
  });
}

export function useInspection(id: string) {
  return useQuery({
    queryKey: inspectionKeys.detail(id),
    queryFn: () => inspectionsApi.getById(id),
    enabled: !!id,
  });
}

export function useInspectionReport(id: string, enabled = true) {
  return useQuery({
    queryKey: inspectionKeys.report(id),
    queryFn: () => inspectionsApi.getReport(id),
    enabled: !!id && enabled,
    staleTime: Infinity,
  });
}
