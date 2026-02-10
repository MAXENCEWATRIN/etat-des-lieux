import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { attentionPointsApi } from '../api/attention-points.api';
import { inspectionsApi } from '@features/inspections/api/inspections.api';
import { attentionPointKeys } from './useAttentionPoints';
import { inspectionKeys } from '@features/inspections/hooks/useInspections';
import { getFileExtension } from './useAudioRecorder';
import { PointCategory, PointStatus } from '@shared/types/enums';

export interface CreateAttentionPointWithPhotosInput {
  inspectionId: string;
  roomId: string;
  propertyId: string;
  roomName: string;
  category: PointCategory;
  description: string;
  audioBlob?: Blob;
  photos: File[];
}

interface UploadProgress {
  step: 'idle' | 'uploading-photos' | 'creating-point' | 'creating-review' | 'done' | 'error';
  photosUploaded: number;
  totalPhotos: number;
  error?: string;
}

export function useCreateAttentionPointWithPhotos() {
  const queryClient = useQueryClient();
  const [progress, setProgress] = useState<UploadProgress>({
    step: 'idle',
    photosUploaded: 0,
    totalPhotos: 0,
  });

  const mutation = useMutation({
    mutationFn: async (input: CreateAttentionPointWithPhotosInput) => {
      const { inspectionId, roomId, propertyId, roomName, category, description, audioBlob, photos } = input;

      // Reset progress
      setProgress({
        step: 'uploading-photos',
        photosUploaded: 0,
        totalPhotos: photos.length,
      });

      // Step 1: Upload photos in parallel
      const photoIds: string[] = [];

      if (photos.length > 0) {
        const uploadPromises = photos.map(async (photo) => {
          const result = await inspectionsApi.uploadPhoto(inspectionId, roomId, photo);
          setProgress((prev) => ({
            ...prev,
            photosUploaded: prev.photosUploaded + 1,
          }));
          return result.photoId;
        });

        const results = await Promise.all(uploadPromises);
        photoIds.push(...results);
      }

      // Step 2: Create attention point
      setProgress((prev) => ({ ...prev, step: 'creating-point' }));

      const attentionPoint = await attentionPointsApi.create({
        propertyId,
        roomName,
        category,
        description: 'Point signale', // Initial placeholder, real description goes in review
      });

      // Step 3: Create initial review with the actual description and photos
      setProgress((prev) => ({ ...prev, step: 'creating-review' }));

      if (audioBlob && audioBlob.size > 0) {
        // Audio mode - use review with audio
        const ext = getFileExtension(audioBlob.type);
        const audioFile = new File([audioBlob], `description.${ext}`, {
          type: audioBlob.type || 'audio/webm',
        });

        await attentionPointsApi.reviewWithAudio(attentionPoint.id, {
          audio: audioFile,
          inspectionId,
          newStatus: PointStatus.OPEN,
          photos360Ids: photoIds,
        });
      } else {
        // Text mode - use review with text
        await attentionPointsApi.review(attentionPoint.id, {
          inspectionId,
          newStatus: PointStatus.OPEN,
          textInput: description,
          photos360Ids: photoIds,
        });
      }

      setProgress((prev) => ({ ...prev, step: 'done' }));

      return attentionPoint;
    },
    onSuccess: (_, variables) => {
      // Invalidate all attention point queries
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listByProperty(variables.propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.listOpenByProperty(variables.propertyId),
      });
      queryClient.invalidateQueries({
        queryKey: attentionPointKeys.all,
      });
      // Also invalidate inspection to refresh photo counts
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.detail(variables.inspectionId),
      });
      queryClient.invalidateQueries({
        queryKey: inspectionKeys.all,
      });
    },
    onError: (error) => {
      setProgress((prev) => ({
        ...prev,
        step: 'error',
        error: error instanceof Error ? error.message : 'Une erreur est survenue',
      }));
    },
  });

  const reset = () => {
    setProgress({
      step: 'idle',
      photosUploaded: 0,
      totalPhotos: 0,
    });
    mutation.reset();
  };

  return {
    ...mutation,
    progress,
    reset,
  };
}
