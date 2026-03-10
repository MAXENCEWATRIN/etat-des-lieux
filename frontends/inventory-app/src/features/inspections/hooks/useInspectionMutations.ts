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
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
    },
  });
}

export function useAddRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      data,
    }: {
      inspectionId: string;
      data: AddRoomInput;
    }) => inspectionsApi.addRoom(inspectionId, data),
    onSuccess: (_, { inspectionId }) => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: ['properties'],
      });
    },
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
      roomId,
      file,
    }: {
      inspectionId: string;
      roomId: string;
      file: File;
    }) => inspectionsApi.uploadPhoto(inspectionId, roomId, file),
    onSuccess: (_, { inspectionId }) => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
    },
  });
}

export function useCompleteInspection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (inspectionId: string) => inspectionsApi.complete(inspectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
    },
  });
}

export function useGeneratePdf() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      inspectionId,
    }: {
      inspectionId: string;
    }) => inspectionsApi.generatePdf(inspectionId),
    onSuccess: (_, { inspectionId }) => {
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
    },
  });
}
