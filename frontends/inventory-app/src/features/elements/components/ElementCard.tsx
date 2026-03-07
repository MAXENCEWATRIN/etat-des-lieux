import { useRef } from 'react';
import { ImagePlus } from 'lucide-react';
import type { RoomElement } from '@shared/types/element.types';
import { ElementConditionBadge } from './ElementConditionBadge';

interface ElementCardProps {
  element: RoomElement;
  onUploadPhoto?: (elementId: string, file: File) => void;
  isUploadingPhoto?: boolean;
}

const MAX_PHOTOS = 3;

export function ElementCard({ element, onUploadPhoto, isUploadingPhoto }: ElementCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoCount = element.photos?.length ?? 0;
  const canAddPhoto = onUploadPhoto && photoCount < MAX_PHOTOS;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadPhoto) {
      onUploadPhoto(element.id, file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="rounded-md border border-border bg-card px-3 py-2.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-foreground">{element.typeLabel}</p>
        <ElementConditionBadge condition={element.condition} className="flex-shrink-0" />
      </div>
      {element.description && (
        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{element.description}</p>
      )}
      {(photoCount > 0 || canAddPhoto) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {element.photos?.map((photo) => (
            <div
              key={photo.id}
              className="h-14 w-14 rounded border border-border overflow-hidden bg-muted"
            >
              <img
                src={photo.thumbnailUrl ?? photo.storageUrl}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
          {canAddPhoto && (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-14 w-14 rounded border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-muted-foreground hover:border-muted-foreground/60 hover:text-foreground transition-colors"
                disabled={isUploadingPhoto}
                title={`Ajouter une photo (${photoCount}/${MAX_PHOTOS})`}
              >
                <ImagePlus className="h-4 w-4" />
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
