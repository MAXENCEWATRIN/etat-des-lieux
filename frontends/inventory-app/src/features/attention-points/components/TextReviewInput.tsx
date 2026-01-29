import { Textarea, Label } from '@shared/components/ui';

interface TextReviewInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function TextReviewInput({
  value,
  onChange,
  placeholder = 'Decrivez les observations faites lors de cette revision...',
  disabled = false,
}: TextReviewInputProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor="review-text">Observations</Label>
      <Textarea
        id="review-text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="min-h-[120px] resize-none"
      />
      <p className="text-xs text-muted-foreground">
        Mode texte actif. Decrivez en detail l'etat actuel du point d'attention.
      </p>
    </div>
  );
}
