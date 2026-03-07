import { useState, useEffect, useCallback } from 'react';
import { Mic, Pause, Play, Square, Loader2 } from 'lucide-react';
import { Button } from '@shared/components/ui';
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

  const handleStop = useCallback(() => {
    if (recorder.isRecording) {
      recorder.stop();
    }
  }, [recorder]);

  // Soumettre automatiquement quand audioBlob est disponible apres stop()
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
          title: 'Segment enregistre',
          description: 'La transcription a ete sauvegardee.',
          variant: 'success',
        });

        recorder.reset();
        onSegmentCreated?.();
      } catch (error) {
        toast({
          title: 'Erreur',
          description: getErrorMessage(error),
          variant: 'destructive',
        });
        recorder.reset();
      } finally {
        setIsSubmitting(false);
      }
    };

    submit();
  }, [recorder.audioBlob]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasStarted = recorder.isRecording || recorder.isPaused;

  // Etat initial : bouton pour demarrer
  if (!hasStarted && !isSubmitting) {
    return (
      <div className="space-y-2">
        <Button
          variant="outline"
          className="w-full sm:w-auto gap-2"
          onClick={recorder.start}
          disabled={disabled}
        >
          <Mic className="h-4 w-4" />
          Enregistrer un audio
        </Button>
        {recorder.error && (
          <p className="text-sm text-destructive">{recorder.error}</p>
        )}
      </div>
    );
  }

  // Etat en cours de soumission
  if (isSubmitting) {
    return (
      <div className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Transcription en cours...</span>
      </div>
    );
  }

  // Etat enregistrement actif
  return (
    <div className="rounded-lg border bg-card p-4 space-y-4">
      <AudioWaveform
        analyserNode={recorder.analyserNode}
        isRecording={recorder.isRecording && !recorder.isPaused}
      />

      <div className="flex items-center justify-between">
        <span className="text-lg font-mono tabular-nums text-muted-foreground">
          {formatDuration(recorder.duration)}
        </span>

        <div className="flex items-center gap-2">
          {recorder.isPaused ? (
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={recorder.resume}
            >
              <Play className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 rounded-full"
              onClick={recorder.pause}
            >
              <Pause className="h-4 w-4" />
            </Button>
          )}

          <Button
            size="sm"
            onClick={handleStop}
            className="gap-2"
          >
            <Square className="h-3 w-3" />
            Terminer
          </Button>
        </div>
      </div>

      {recorder.error && (
        <p className="text-sm text-destructive">{recorder.error}</p>
      )}
    </div>
  );
}
