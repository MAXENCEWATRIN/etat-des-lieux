import { Plus, X } from 'lucide-react';
import { useRef } from 'react';
import { Label } from '@shared/components/ui';

interface PhotoUploadGridProps {
  photos: File[];
  onPhotosChange: (photos: File[]) => void;
  maxPhotos?: number;
  disabled?: boolean;
}

export function PhotoUploadGrid({
  photos,
  onPhotosChange,
  maxPhotos = 5,
  disabled = false,
}: PhotoUploadGridProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = maxPhotos - photos.length;
    const filesToAdd = files.slice(0, remainingSlots);

    onPhotosChange([...photos, ...filesToAdd]);

    // Reset input to allow selecting the same file again
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const handleRemove = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  const handleAddClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <Label>Photos (max {maxPhotos})</Label>
      <div className="grid grid-cols-3 gap-2">
        {photos.map((photo, index) => (
          <div
            key={index}
            className="relative aspect-square rounded-md overflow-hidden bg-muted"
          >
            <img
              src={URL.createObjectURL(photo)}
              alt={`Photo ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute top-1 right-1 p-1 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}

        {photos.length < maxPhotos && !disabled && (
          <button
            type="button"
            onClick={handleAddClick}
            className="aspect-square rounded-md border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Plus className="h-6 w-6" />
            <span className="text-xs">Ajouter</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled}
      />

      <p className="text-xs text-muted-foreground">
        {photos.length}/{maxPhotos} photo{photos.length !== 1 ? 's' : ''} selectionnee{photos.length !== 1 ? 's' : ''}
      </p>
    </div>
  );
}
