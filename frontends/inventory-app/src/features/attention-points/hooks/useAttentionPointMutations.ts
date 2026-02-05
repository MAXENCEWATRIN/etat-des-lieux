import { useMutation, useQueryClient } from '@tanstack/react-query';
import { attentionPointsApi } from '../api/attention-points.api';
import { attentionPointKeys } from './useAttentionPoints';
import type {
  CreateAttentionPointInput,
  ReviewAttentionPointInput,
} from '@shared/types/attention-point.types';

export function useCreateAttentionPoint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAttentionPointInput) =>
      attentionPointsApi.create(data),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listByProperty(propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listOpenByProperty(propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.all,
      });
    },
  });
}

export function useReviewAttentionPoint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: ReviewAttentionPointInput;
    }) => attentionPointsApi.review(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.all,
      });
    },
  });
}

export function useReviewAttentionPointWithAudio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        inspectionId: string;
        newStatus: string;
        audioFile: File;
        photos360Ids?: string[];
      };
    }) =>
      attentionPointsApi.reviewWithAudio(id, {
        audio: data.audioFile,
        inspectionId: data.inspectionId,
        newStatus: data.newStatus,
        photos360Ids: data.photos360Ids,
      }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.detail(id),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.all,
      });
    },
  });
}
