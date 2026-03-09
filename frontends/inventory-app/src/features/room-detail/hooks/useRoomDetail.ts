import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { roomDetailApi } from '../api/room-detail.api';
import { inspectionKeys } from '@features/inspections/hooks/useInspections';
import { elementKeys } from '@features/elements';
import type { ApplyRoomElementsPayload } from '@shared/types';

export const roomDetailKeys = {
  all: ['room-detail'] as const,
  detail: (inspectionId: string, roomId: string) =>
    ['room-detail', inspectionId, roomId] as const,
};

export function useRoomDetail(inspectionId: string, roomId: string) {
  return useQuery({
    queryKey: roomDetailKeys.detail(inspectionId, roomId),
    queryFn: () => roomDetailApi.getRoomDetail(inspectionId, roomId),
    enabled: !!inspectionId && !!roomId,
  });
}

export function useCreateAudioSegment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      roomId,
      roomName,
      audioBlob,
    }: {
      inspectionId: string;
      roomId: string;
      roomName: string;
      audioBlob: Blob;
    }) => roomDetailApi.createAudioSegment(inspectionId, roomId, roomName, audioBlob),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: roomDetailKeys.detail(inspectionId, roomId),
      });
    },
  });
}

export function useFinalizeRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ inspectionId, roomId }: { inspectionId: string; roomId: string }) =>
      roomDetailApi.finalizeRoom(inspectionId, roomId),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: roomDetailKeys.detail(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
    },
  });
}

export function useCancelRoomFinalize() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ inspectionId, roomId }: { inspectionId: string; roomId: string }) =>
      roomDetailApi.cancelRoomFinalize(inspectionId, roomId),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: roomDetailKeys.detail(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
    },
  });
}

export function useApplyRoomElements() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      roomId,
      payload,
    }: {
      inspectionId: string;
      roomId: string;
      payload: ApplyRoomElementsPayload;
    }) => roomDetailApi.applyRoomElements(inspectionId, roomId, payload),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: roomDetailKeys.detail(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoom(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: elementKeys.byRoomNature(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
    },
  });
}

export function useFreezeRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ inspectionId, roomId }: { inspectionId: string; roomId: string }) =>
      roomDetailApi.freezeRoom(inspectionId, roomId),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: roomDetailKeys.detail(inspectionId, roomId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
    },
  });
}
