import { useQuery } from '@tanstack/react-query';
import { attentionPointsApi } from '../api/attention-points.api';

export const attentionPointKeys = {
  all: ['attention-points'] as const,
  lists: () => [...attentionPointKeys.all, 'list'] as const,
  listByProperty: (propertyId: string) =>
    [...attentionPointKeys.lists(), 'property', propertyId] as const,
  listOpenByProperty: (propertyId: string) =>
    [...attentionPointKeys.lists(), 'property', propertyId, 'open'] as const,
  details: () => [...attentionPointKeys.all, 'detail'] as const,
  detail: (id: string) => [...attentionPointKeys.details(), id] as const,
};

export function useAttentionPoints(propertyId: string) {
  return useQuery({
    queryKey: attentionPointKeys.listByProperty(propertyId),
    queryFn: () => attentionPointsApi.getByProperty(propertyId),
    enabled: !!propertyId,
  });
}

export function useOpenAttentionPoints(propertyId: string) {
  return useQuery({
    queryKey: attentionPointKeys.listOpenByProperty(propertyId),
    queryFn: () => attentionPointsApi.getOpenByProperty(propertyId),
    enabled: !!propertyId,
  });
}

export function useAttentionPoint(id: string) {
  return useQuery({
    queryKey: attentionPointKeys.detail(id),
    queryFn: () => attentionPointsApi.getById(id),
    enabled: !!id,
  });
}
