import { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import { TextReviewInput } from './TextReviewInput';
import { AudioReviewInput } from './AudioReviewInput';
import { getFileExtension } from '../hooks/useAudioRecorder';
import { PointStatus } from '@shared/types/enums';
import type { SpeechToTextMode } from '@shared/types/config.types';

interface ReviewFormProps {
  inspectionId: string;
  mode: SpeechToTextMode;
  currentStatus: PointStatus;
  onTextSubmit: (data: {
    inspectionId: string;
    newStatus: PointStatus;
    textInput: string;
    photos360Ids?: string[];
  }) => void;
  onAudioSubmit: (data: {
    inspectionId: string;
    newStatus: PointStatus;
    audioFile: File;
    photos360Ids?: string[];
  }) => void;
  isLoading: boolean;
}

const STATUS_OPTIONS = [
  { value: PointStatus.STABLE, label: 'Stable (pas de changement)' },
  { value: PointStatus.IMPROVED, label: 'Ameliore' },
  { value: PointStatus.WORSENED, label: 'Degrade' },
  { value: PointStatus.CLOSED, label: 'Ferme (resolu)' },
];

export function ReviewForm({
  inspectionId,
  mode,
  currentStatus,
  onTextSubmit,
  onAudioSubmit,
  isLoading,
}: ReviewFormProps) {
  const [newStatus, setNewStatus] = useState<PointStatus>(PointStatus.STABLE);
  const [textInput, setTextInput] = useState('');
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'mock') {
      if (!textInput.trim()) return;
      onTextSubmit({
        inspectionId,
        newStatus,
        textInput: textInput.trim(),
      });
    } else {
      if (!audioBlob || audioBlob.size === 0) return;
      const ext = getFileExtension(audioBlob.type);
      const audioFile = new File([audioBlob], `review.${ext}`, {
        type: audioBlob.type,
      });
      onAudioSubmit({
        inspectionId,
        newStatus,
        audioFile,
      });
    }
  };

  const isValid =
    mode === 'mock'
      ? textInput.trim().length > 0
      : audioBlob !== null && audioBlob.size > 0;

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Nouvelle revision</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="status">Nouveau statut</Label>
            <Select
              value={newStatus}
              onValueChange={(value) => setNewStatus(value as PointStatus)}
            >
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.filter(
                  (option) =>
                    // Don't show current status as option, unless it's STABLE
                    option.value !== currentStatus || option.value === PointStatus.STABLE
                ).map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {mode === 'mock' ? (
            <TextReviewInput
              value={textInput}
              onChange={setTextInput}
              disabled={isLoading}
            />
          ) : (
            <AudioReviewInput
              onAudioReady={setAudioBlob}
              disabled={isLoading}
            />
          )}
        </CardContent>
        <CardFooter>
          <Button
            type="submit"
            disabled={!isValid || isLoading}
            className="w-full"
          >
            {isLoading ? 'Validation...' : 'Valider la revision'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
