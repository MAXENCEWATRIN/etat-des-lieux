import { useState, useEffect, useCallback } from 'react';
import { Mic, Pause, Play, Square, X, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Button,
} from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { AudioWaveform } from '@features/audio/components/AudioWaveform';
import { useAudioRecorder, getFileExtension } from '@features/audio/hooks/useAudioRecorder';
import { useCreateRoomDescription } from '../hooks/useRoomDescriptionMutations';
import { getErrorMessage } from '@core/api/client';
import type { Room } from '@shared/types/inspection.types';

interface AudioDescriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  inspectionId: string;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioDescriptionDialog({
  isOpen,
  onClose,
  room,
  inspectionId,
}: AudioDescriptionDialogProps) {
  const recorder = useAudioRecorder();
  const createMutation = useCreateRoomDescription();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Reset when dialog closes
  useEffect(() => {
    if (!isOpen) {
      recorder.reset();
      setIsSubmitting(false);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = useCallback(() => {
    if (isSubmitting) return;
    recorder.reset();
    onClose();
  }, [isSubmitting, recorder, onClose]);

  const handleFinish = useCallback(async () => {
    if (recorder.isRecording) {
      recorder.stop();
    }
  }, [recorder]);

  // Watch for audioBlob to be set after stop
  useEffect(() => {
    if (!recorder.audioBlob || isSubmitting) return;

    const submit = async () => {
      setIsSubmitting(true);
      try {
        const mimeType = recorder.audioBlob!.type || 'audio/webm';
        const ext = getFileExtension(mimeType);
        const audioFile = new File([recorder.audioBlob!], `room-description.${ext}`, {
          type: mimeType,
        });

        await createMutation.mutateAsync({
          inspectionId,
          roomId: room.id,
          audio: audioFile,
          roomName: room.name,
        });

        toast({
          title: 'Description enregistree',
          description: 'La transcription audio a ete sauvegardee.',
          variant: 'success',
        });
        onClose();
      } catch (error) {
        toast({
          title: 'Erreur',
          description: getErrorMessage(error),
          variant: 'destructive',
        });
        setIsSubmitting(false);
      }
    };

    submit();
  }, [recorder.audioBlob]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasStarted = recorder.isRecording || recorder.isPaused;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Description audio - {room.name}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center gap-6 py-6">
          {/* Waveform */}
          {hasStarted && (
            <AudioWaveform
              analyserNode={recorder.analyserNode}
              isRecording={recorder.isRecording && !recorder.isPaused}
            />
          )}

          {/* Duration */}
          <div className="text-2xl font-mono tabular-nums text-muted-foreground">
            {formatDuration(recorder.duration)}
          </div>

          {/* Main mic button */}
          {!hasStarted && !isSubmitting && (
            <button
              onClick={recorder.start}
              className="w-20 h-20 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
            >
              <Mic className="h-8 w-8" />
            </button>
          )}

          {/* Recording controls */}
          {hasStarted && !isSubmitting && (
            <div className="flex items-center gap-4">
              {recorder.isPaused ? (
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 rounded-full"
                  onClick={recorder.resume}
                >
                  <Play className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 rounded-full"
                  onClick={recorder.pause}
                >
                  <Pause className="h-5 w-5" />
                </Button>
              )}
            </div>
          )}

          {/* Submitting state */}
          {isSubmitting && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Transcription en cours...</span>
            </div>
          )}

          {/* Error */}
          {recorder.error && (
            <p className="text-sm text-destructive text-center">{recorder.error}</p>
          )}

          {/* Hint */}
          {!hasStarted && !isSubmitting && (
            <p className="text-sm text-muted-foreground text-center">
              Appuyez sur le micro pour commencer l'enregistrement
            </p>
          )}
        </div>

        <DialogFooter>
          {hasStarted && !isSubmitting ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                className="gap-1"
              >
                <X className="h-4 w-4" />
                Annuler
              </Button>
              <Button onClick={handleFinish}>
                <Square className="h-4 w-4 mr-2" />
                Terminer
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Patientez...' : 'Fermer'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
