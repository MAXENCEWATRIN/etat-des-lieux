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
import { PointStatus } from '@shared/types/enums';

interface ReviewFormProps {
  inspectionId: string;
  currentStatus: PointStatus;
  onTextSubmit: (data: {
    inspectionId: string;
    newStatus: PointStatus;
    textInput: string;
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
  currentStatus,
  onTextSubmit,
  isLoading,
}: ReviewFormProps) {
  const [newStatus, setNewStatus] = useState<PointStatus>(PointStatus.STABLE);
  const [textInput, setTextInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    onTextSubmit({
      inspectionId,
      newStatus,
      textInput: textInput.trim(),
    });
  };

  const isValid = textInput.trim().length > 0;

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

          <TextReviewInput
            value={textInput}
            onChange={setTextInput}
            disabled={isLoading}
          />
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
