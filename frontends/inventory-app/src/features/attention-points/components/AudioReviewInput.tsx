import { Mic, Square, Pause, Play, Trash2, AlertCircle } from 'lucide-react';
import { Button, Label } from '@shared/components/ui';
import { AudioWaveform } from './AudioWaveform';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useEffect } from 'react';

interface AudioReviewInputProps {
  onAudioReady: (blob: Blob | null) => void;
  disabled?: boolean;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function AudioReviewInput({
  onAudioReady,
  disabled = false,
}: AudioReviewInputProps) {
  const {
    isRecording,
    isPaused,
    duration,
    audioBlob,
    analyserNode,
    start,
    stop,
    pause,
    resume,
    reset,
    error,
  } = useAudioRecorder();

  // Notify parent when audio is ready
  useEffect(() => {
    onAudioReady(audioBlob);
  }, [audioBlob, onAudioReady]);

  const handleToggleRecording = async () => {
    if (isRecording) {
      stop();
    } else {
      await start();
    }
  };

  const handleTogglePause = () => {
    if (isPaused) {
      resume();
    } else {
      pause();
    }
  };

  return (
    <div className="space-y-4">
      <Label>Enregistrement audio</Label>

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <AudioWaveform analyserNode={analyserNode} isRecording={isRecording && !isPaused} />

      <div className="flex items-center justify-between">
        <span className="text-2xl font-mono tabular-nums">
          {formatDuration(duration)}
        </span>

        <div className="flex items-center gap-2">
          {audioBlob && !isRecording && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={reset}
              disabled={disabled}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}

          {isRecording && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleTogglePause}
              disabled={disabled}
            >
              {isPaused ? (
                <Play className="h-4 w-4" />
              ) : (
                <Pause className="h-4 w-4" />
              )}
            </Button>
          )}

          <Button
            type="button"
            variant={isRecording ? 'destructive' : 'default'}
            size="icon"
            onClick={handleToggleRecording}
            disabled={disabled}
            className="h-12 w-12 rounded-full"
          >
            {isRecording ? (
              <Square className="h-5 w-5" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {audioBlob && !isRecording && (
        <div className="p-3 rounded-md bg-muted">
          <p className="text-sm text-muted-foreground">
            Enregistrement pret ({formatDuration(duration)})
          </p>
          <audio
            src={URL.createObjectURL(audioBlob)}
            controls
            className="w-full mt-2"
          />
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Mode Whisper actif. Enregistrez vocalement vos observations.
        L'audio sera transcrit automatiquement.
      </p>
    </div>
  );
}
