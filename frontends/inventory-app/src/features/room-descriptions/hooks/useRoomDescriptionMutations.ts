import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roomDescriptionsApi } from '../api/room-descriptions.api';
import { roomDescriptionKeys } from './useRoomDescriptions';
import type { UpdateRoomDescriptionInput } from '@shared/types/room-description.types';

export function useCreateRoomDescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      inspectionId: string;
      roomId: string;
      audio: File;
      roomName: string;
    }) =>
      roomDescriptionsApi.create(data.inspectionId, data.roomId, {
        audio: data.audio,
        roomName: data.roomName,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: roomDescriptionKeys.all,
      });
    },
  });
}

export function useUpdateRoomDescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoomDescriptionInput }) =>
      roomDescriptionsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: roomDescriptionKeys.all,
      });
    },
  });
}

export function useDeleteRoomDescription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => roomDescriptionsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: roomDescriptionKeys.all,
      });
    },
  });
}
