import { Camera, Image } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Photo360Thumbnail } from '@features/photos';
import type { Room } from '@shared/types/inspection.types';

interface RoomCardProps {
  room: Room;
  canEdit: boolean;
  onUploadPhoto: (file: File) => void;
  onViewPhoto: (photos: { id: string; url: string }[], index: number) => void;
  isUploading: boolean;
}

export function RoomCard({
  room,
  canEdit,
  onUploadPhoto,
  onViewPhoto,
  isUploading,
}: RoomCardProps) {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadPhoto(file);
    }
  };

  const photos = room.photos360.map((photo) => ({
    id: photo.id,
    url: photo.storageUrl,
    thumbnail: photo.thumbnailUrl ?? photo.storageUrl,
  }));

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{room.name}</CardTitle>
          <span className="text-sm text-muted-foreground">
            {room.photos360.length} photo{room.photos360.length !== 1 ? 's' : ''}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {photos.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <Photo360Thumbnail
                key={photo.id}
                thumbnailUrl={photo.thumbnail}
                onClick={() =>
                  onViewPhoto(
                    photos.map((p) => ({ id: p.id, url: p.url })),
                    index
                  )
                }
              />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
            <Image className="h-4 w-4 mr-2" />
            Aucune photo
          </div>
        )}

        {canEdit && (
          <div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id={`photo-upload-${room.id}`}
              disabled={isUploading}
            />
            <label htmlFor={`photo-upload-${room.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="w-full cursor-pointer"
                asChild
                disabled={isUploading}
              >
                <span>
                  <Camera className="h-4 w-4 mr-2" />
                  {isUploading ? 'Upload...' : 'Ajouter une photo 360'}
                </span>
              </Button>
            </label>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
