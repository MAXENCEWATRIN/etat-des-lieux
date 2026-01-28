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
    },
  });
}

export function useReviewAttentionPoint(pointId: string, propertyId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ReviewAttentionPointInput) =>
      attentionPointsApi.review(pointId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.detail(pointId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listByProperty(propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listOpenByProperty(propertyId),
      });
    },
  });
}

export function useReviewAttentionPointWithAudio(
  pointId: string,
  propertyId: string
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      audio: File;
      inspectionId: string;
      newStatus: string;
      photos360Ids?: string[];
    }) => attentionPointsApi.reviewWithAudio(pointId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.detail(pointId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listByProperty(propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listOpenByProperty(propertyId),
      });
    },
  });
}
