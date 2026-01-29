import { useRef } from 'react';
import { Camera, Upload } from 'lucide-react';
import { Button } from '@shared/components/ui';

interface PhotoCaptureProps {
  onCapture: (file: File) => void;
  disabled?: boolean;
  isLoading?: boolean;
}

export function PhotoCapture({
  onCapture,
  disabled = false,
  isLoading = false,
}: PhotoCaptureProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onCapture(file);
      // Reset input to allow selecting the same file again
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || isLoading}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={handleClick}
          disabled={disabled || isLoading}
          className="flex-1"
        >
          <Camera className="h-4 w-4 mr-2" />
          {isLoading ? 'Upload...' : 'Prendre une photo'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleClick}
          disabled={disabled || isLoading}
        >
          <Upload className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-center">
        Formats acceptes: JPEG, PNG, WebP
      </p>
    </div>
  );
}
