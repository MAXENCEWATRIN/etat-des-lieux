import { useQuery } from '@tanstack/react-query';
import { elementsApi } from '../api/elements.api';

export const elementKeys = {
  all: ['elements'] as const,
  references: () => ['element-references'] as const,
  byRoom: (inspectionId: string, roomId: string) =>
    [...elementKeys.all, 'room', inspectionId, roomId] as const,
  byRoomNature: (inspectionId: string, roomId: string) =>
    [...elementKeys.all, 'room-nature', inspectionId, roomId] as const,
};

export function useElementReferences() {
  return useQuery({
    queryKey: elementKeys.references(),
    queryFn: () => elementsApi.getReferences(),
    staleTime: Infinity,
  });
}
