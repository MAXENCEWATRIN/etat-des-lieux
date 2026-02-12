import { useQuery } from '@tanstack/react-query';
import { roomDescriptionsApi } from '../api/room-descriptions.api';

export const roomDescriptionKeys = {
  all: ['room-descriptions'] as const,
  lists: () => [...roomDescriptionKeys.all, 'list'] as const,
  listByInspection: (inspectionId: string) =>
    [...roomDescriptionKeys.lists(), 'inspection', inspectionId] as const,
  listByProperty: (propertyId: string) =>
    [...roomDescriptionKeys.lists(), 'property', propertyId] as const,
};

export function useRoomDescriptionsByInspection(inspectionId: string) {
  return useQuery({
    queryKey: roomDescriptionKeys.listByInspection(inspectionId),
    queryFn: () => roomDescriptionsApi.getByInspection(inspectionId),
    enabled: !!inspectionId,
  });
}

export function useRoomDescriptionsByProperty(propertyId: string) {
  return useQuery({
    queryKey: roomDescriptionKeys.listByProperty(propertyId),
    queryFn: () => roomDescriptionsApi.getByProperty(propertyId),
    enabled: !!propertyId,
  });
}
