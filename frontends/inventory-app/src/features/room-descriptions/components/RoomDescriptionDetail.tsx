import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  Textarea,
  Label,
} from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { useUpdateRoomDescription, useDeleteRoomDescription } from '../hooks/useRoomDescriptionMutations';
import { getErrorMessage } from '@core/api/client';
import type { RoomDescription } from '@shared/types/room-description.types';

interface RoomDescriptionDetailProps {
  description: RoomDescription;
  isOpen: boolean;
  onClose: () => void;
}

export function RoomDescriptionDetail({
  description,
  isOpen,
  onClose,
}: RoomDescriptionDetailProps) {
  const [improvedText, setImprovedText] = useState(description.improvedTranscription ?? '');
  const updateMutation = useUpdateRoomDescription();
  const deleteMutation = useDeleteRoomDescription();

  const handleSaveImproved = async () => {
    try {
      await updateMutation.mutateAsync({
        id: description.id,
        data: { improvedTranscription: improvedText || null },
      });
      toast({
        title: 'Sauvegarde',
        description: 'La transcription améliorée a été mise à jour.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleClearImproved = async () => {
    try {
      await updateMutation.mutateAsync({
        id: description.id,
        data: { improvedTranscription: null },
      });
      setImprovedText('');
      toast({
        title: 'Supprimé',
        description: 'La transcription améliorée a été supprimée.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('Supprimer cette description audio ? Cette action est irréversible.')) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(description.id);
      toast({
        title: 'Supprimé',
        description: 'La description audio a été supprimée.',
        variant: 'success',
      });
      onClose();
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const isPending = updateMutation.isPending || deleteMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{description.roomName} - Description audio</DialogTitle>
        </DialogHeader>

        <div className="grid gap-6 md:grid-cols-2 py-4">
          {/* Left column: Raw transcription */}
          <div className="space-y-3">
            <Label>Transcription brute</Label>
            <Textarea
              value={description.rawTranscription}
              readOnly
              className="min-h-[200px] bg-muted"
            />
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteAll}
              disabled={isPending}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer tout
            </Button>
          </div>

          {/* Right column: Improved transcription */}
          <div className="space-y-3">
            <Label>Transcription amelioree</Label>
            <Textarea
              value={improvedText}
              onChange={(e) => setImprovedText(e.target.value)}
              className="min-h-[200px]"
              placeholder="Aucune transcription amelioree..."
              disabled={isPending}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={handleSaveImproved}
                disabled={isPending}
              >
                <Save className="h-4 w-4 mr-2" />
                Sauvegarder
              </Button>
              {description.improvedTranscription && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearImproved}
                  disabled={isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
