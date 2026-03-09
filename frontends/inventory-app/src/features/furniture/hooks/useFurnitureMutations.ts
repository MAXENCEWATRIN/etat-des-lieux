import { useMutation, useQueryClient } from '@tanstack/react-query';
import { furnitureApi } from '../api/furniture.api';
import type { FurnitureItemInput, UpsertFurnitureAssessmentInput } from '@shared/types/furniture.types';
import { propertyFurnitureKeys } from './usePropertyFurniture';
import { furnitureAssessmentKeys } from './useRoomFurnitureAssessments';

export function useSavePropertyFurniture() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      propertyId,
      items,
    }: {
      propertyId: string;
      items: FurnitureItemInput[];
    }) => furnitureApi.savePropertyFurniture(propertyId, items),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({
        queryKey: propertyFurnitureKeys.byProperty(propertyId),
      });
    },
  });
}

export function useUpsertFurnitureAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      roomId,
      furnitureItemId,
      input,
    }: {
      inspectionId: string;
      roomId: string;
      furnitureItemId: string;
      input: UpsertFurnitureAssessmentInput;
    }) =>
      furnitureApi.upsertAssessment(inspectionId, roomId, furnitureItemId, input),
    onSuccess: (_, { inspectionId, roomId }) => {
      queryClient.invalidateQueries({
        queryKey: furnitureAssessmentKeys.byRoom(inspectionId, roomId),
      });
    },
  });
}
