import { useMutation, useQueryClient } from '@tanstack/react-query';
import { inspectionsApi } from '../api/inspections.api';
import { inspectionKeys } from './useInspections';
import type { CreateInspectionInput, AddRoomInput } from '@shared/types/inspection.types';

export function useCreateInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateInspectionInput) => inspectionsApi.create(data),
    onSuccess: (_, { propertyId }) => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.listByProperty(propertyId),
      });
    },
  });
}

export function useAddRoom(inspectionId: string, propertyId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddRoomInput) => inspectionsApi.addRoom(inspectionId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.listByProperty(propertyId),
      });
    },
  });
}

export function useUploadPhoto(inspectionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ roomId, file }: { roomId: string; file: File }) =>
      inspectionsApi.uploadPhoto(inspectionId, roomId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
    },
  });
}

export function useCompleteInspection(inspectionId: string, propertyId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => inspectionsApi.complete(inspectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.listByProperty(propertyId),
      });
    },
  });
}
