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
import { AudioWaveform } from '@features/audio/components/AudioWaveform';
import { useAudioRecorder, getFileExtension } from '@features/audio/hooks/useAudioRecorder';
import { useCreateAudioSegment } from '../hooks/useRoomDetail';
import { toast } from '@shared/components/ui/Toast';
import { getErrorMessage } from '@core/api/client';

interface AudioRecorderInlineProps {
  inspectionId: string;
  roomId: string;
  roomName: string;
  onSegmentCreated?: () => void;
  disabled?: boolean;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioRecorderInline({
  inspectionId,
  roomId,
  roomName,
  onSegmentCreated,
  disabled = false,
}: AudioRecorderInlineProps) {
  const recorder = useAudioRecorder();
  const createSegment = useCreateAudioSegment();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Reset when dialog closes
  useEffect(() => {
    if (!isDialogOpen) {
      recorder.reset();
      setIsSubmitting(false);
    }
  }, [isDialogOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = useCallback(() => {
    if (isSubmitting) return;
    recorder.reset();
    setIsDialogOpen(false);
  }, [isSubmitting, recorder]);

  const handleFinish = useCallback(() => {
    if (recorder.isRecording) {
      recorder.stop();
    }
  }, [recorder]);

  // Auto-submit when audioBlob is available after stop()
  useEffect(() => {
    if (!recorder.audioBlob || isSubmitting) return;

    const submit = async () => {
      setIsSubmitting(true);
      try {
        const mimeType = recorder.audioBlob!.type || 'audio/webm';
        const ext = getFileExtension(mimeType);
        const audioFile = new File([recorder.audioBlob!], `audio-segment.${ext}`, {
          type: mimeType,
        });

        await createSegment.mutateAsync({
          inspectionId,
          roomId,
          roomName,
          audioBlob: audioFile,
        });

        toast({
          title: 'Segment enregistré',
          description: 'La transcription a été sauvegardée.',
          variant: 'success',
        });

        onSegmentCreated?.();
        setIsDialogOpen(false);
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
    <>
      <Button
        variant="outline"
        className="w-full sm:w-auto gap-2"
        onClick={() => setIsDialogOpen(true)}
        disabled={disabled}
      >
        <Mic className="h-4 w-4" />
        Enregistrer un audio
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && handleCancel()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Enregistrement audio - {roomName}</DialogTitle>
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
            {hasStarted && !isSubmitting && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
                className="gap-1"
              >
                <X className="h-4 w-4" />
                Annuler
              </Button>
            )}
            {!hasStarted && !isSubmitting && (
              <Button
                type="button"
                variant="outline"
                onClick={handleCancel}
              >
                Fermer
              </Button>
            )}
            {hasStarted && !isSubmitting && (
              <Button onClick={handleFinish}>
                <Square className="h-4 w-4 mr-2" />
                Terminer
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
