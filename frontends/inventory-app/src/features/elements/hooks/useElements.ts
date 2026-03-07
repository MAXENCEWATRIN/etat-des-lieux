import { useQuery } from '@tanstack/react-query';
import { elementsApi } from '../api/elements.api';
import { elementKeys } from './useElementReferences';

export function useElements(inspectionId: string, roomId: string) {
  return useQuery({
    queryKey: elementKeys.byRoom(inspectionId, roomId),
    queryFn: () => elementsApi.getElementsByRoom(inspectionId, roomId),
    enabled: !!inspectionId && !!roomId,
    select: (data) => data.elements,
  });
}

export function useElementsByNature(inspectionId: string, roomId: string) {
  return useQuery({
    queryKey: elementKeys.byRoomNature(inspectionId, roomId),
    queryFn: () => elementsApi.getElementsByRoomByNature(inspectionId, roomId),
    enabled: !!inspectionId && !!roomId,
    select: (data) => data.elementsByNature,
  });
}
