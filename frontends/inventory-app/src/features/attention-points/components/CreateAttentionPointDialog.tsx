import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
  Input,
  Label,
} from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { useConfigStore } from '@core/stores/config.store';
import { TextReviewInput } from './TextReviewInput';
import { AudioReviewInput } from './AudioReviewInput';
import { PhotoUploadGrid } from './PhotoUploadGrid';
import { CategorySelect } from './CategorySelect';
import { useCreateAttentionPointWithPhotos } from '../hooks/useCreateAttentionPointWithPhotos';
import { getErrorMessage } from '@core/api/client';
import { PointCategory } from '@shared/types/enums';
import type { Room } from '@shared/types/inspection.types';

interface CreateAttentionPointDialogProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  inspectionId: string;
  propertyId: string;
}

export function CreateAttentionPointDialog({
  isOpen,
  onClose,
  room,
  inspectionId,
  propertyId,
}: CreateAttentionPointDialogProps) {
  const speechToTextMode = useConfigStore((state) => state.speechToTextMode);

  const [category, setCategory] = useState<PointCategory | ''>('');
  const [description, setDescription] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);

  const { mutateAsync, isPending, progress, reset } = useCreateAttentionPointWithPhotos();

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setCategory('');
      setDescription('');
      setAudioBlob(null);
      setPhotos([]);
      reset();
    }
  }, [isOpen, reset]);

  const isValid =
    category !== '' &&
    (speechToTextMode === 'mock' ? description.trim().length > 0 : audioBlob !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValid || !category) return;

    try {
      await mutateAsync({
        inspectionId,
        roomId: room.id,
        propertyId,
        roomName: room.name,
        category,
        description: description.trim(),
        audioBlob: audioBlob ?? undefined,
        photos,
      });

      onClose();
    } catch (error) {
      toast({
        title: "Erreur de creation",
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const getProgressText = () => {
    switch (progress.step) {
      case 'uploading-photos':
        return `Upload des photos (${progress.photosUploaded}/${progress.totalPhotos})...`;
      case 'creating-point':
        return 'Creation du point...';
      case 'creating-review':
        return 'Enregistrement de la description...';
      case 'error':
        return progress.error ?? 'Une erreur est survenue';
      default:
        return 'Creation...';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isPending && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Signaler un point d'attention</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 py-4">
            {/* Room name - readonly */}
            <div className="space-y-2">
              <Label>Piece</Label>
              <Input value={room.name} disabled />
            </div>

            {/* Category */}
            <CategorySelect
              value={category}
              onChange={setCategory}
              disabled={isPending}
            />

            {/* Description - mode dependent */}
            {speechToTextMode === 'mock' ? (
              <TextReviewInput
                value={description}
                onChange={setDescription}
                disabled={isPending}
                placeholder="Decrivez le probleme constate..."
              />
            ) : (
              <AudioReviewInput
                onAudioReady={setAudioBlob}
                disabled={isPending}
              />
            )}

            {/* Photos */}
            <PhotoUploadGrid
              photos={photos}
              onPhotosChange={setPhotos}
              maxPhotos={5}
              disabled={isPending}
            />

            {/* Progress indicator */}
            {isPending && (
              <div className="text-sm text-muted-foreground text-center py-2">
                {getProgressText()}
              </div>
            )}

            {/* Error display */}
            {progress.step === 'error' && (
              <div className="text-sm text-destructive text-center py-2">
                {progress.error}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={!isValid || isPending}>
              {isPending ? getProgressText() : 'Creer le point'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
