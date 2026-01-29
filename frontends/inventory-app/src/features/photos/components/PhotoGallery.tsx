import { Photo360Thumbnail } from './Photo360Thumbnail';
import { Image } from 'lucide-react';

interface Photo {
  id: string;
  url: string;
  thumbnail?: string;
}

interface PhotoGalleryProps {
  photos: Photo[];
  onViewPhoto: (index: number) => void;
  emptyMessage?: string;
}

export function PhotoGallery({
  photos,
  onViewPhoto,
  emptyMessage = 'Aucune photo',
}: PhotoGalleryProps) {
  if (!photos.length) {
    return (
      <div className="py-4 text-center text-sm text-muted-foreground">
        <Image className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {photos.map((photo, index) => (
        <Photo360Thumbnail
          key={photo.id}
          thumbnailUrl={photo.thumbnail ?? photo.url}
          onClick={() => onViewPhoto(index)}
        />
      ))}
    </div>
  );
}
