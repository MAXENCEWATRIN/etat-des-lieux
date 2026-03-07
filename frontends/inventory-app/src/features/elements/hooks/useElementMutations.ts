import { useMutation, useQueryClient } from '@tanstack/react-query';
import { elementsApi } from '../api/elements.api';
import { elementKeys } from './useElementReferences';
import type { CreateElementPayload, UpdateElementPayload } from '@shared/types/element.types';

export function useCreateElement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateElementPayload) => elementsApi.createElement(payload),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoom(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoomNature(inspectionId, roomId),
      });
    },
  });
}

export function useUpdateElement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateElementPayload; inspectionId: string; roomId: string }) =>
      elementsApi.updateElement(id, payload),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoom(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoomNature(inspectionId, roomId),
      });
    },
  });
}

export function useDeleteElement() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; inspectionId: string; roomId: string }) =>
      elementsApi.deleteElement(id),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoom(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoomNature(inspectionId, roomId),
      });
    },
  });
}

export function useUploadElementPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      elementId,
      file,
    }: {
      elementId: string;
      file: File;
      inspectionId: string;
      roomId: string;
    }) => elementsApi.uploadElementPhoto(elementId, file),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoom(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoomNature(inspectionId, roomId),
      });
    },
  });
}
