import { Camera, Image, AlertTriangle, ChevronRight, Mic } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Photo360Thumbnail } from '@features/photos';
import type { Room } from '@shared/types/inspection.types';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';

interface RoomCardProps {
  room: Room;
  canEdit: boolean;
  onUploadPhoto: (file: File) => void;
  onViewPhoto: (photos: { id: string; url: string }[], index: number) => void;
  isUploading: boolean;
  canCreateAttentionPoint?: boolean;
  onCreateAttentionPoint?: () => void;
  onNavigateToAttentionPoints?: () => void;
  onNavigateToRoomDetail?: () => void;
  onStartAudioDescription?: () => void;
}

export function RoomCard({
  room,
  canEdit,
  onUploadPhoto,
  onViewPhoto,
  isUploading,
  canCreateAttentionPoint = false,
  onCreateAttentionPoint,
  onNavigateToAttentionPoints,
  onNavigateToRoomDetail,
  onStartAudioDescription,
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

  const roomType = getRoomTypeFromName(room.name);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : null;

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger navigation if clicking on buttons or inputs
    const target = e.target as HTMLElement;
    if (
      target.closest('button') ||
      target.closest('input') ||
      target.closest('label')
    ) {
      return;
    }
    if (onNavigateToRoomDetail) {
      onNavigateToRoomDetail();
    } else {
      onNavigateToAttentionPoints?.();
    }
  };

  return (
    <Card
      className={(onNavigateToRoomDetail || onNavigateToAttentionPoints) ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
      onClick={handleCardClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            {RoomIcon && <RoomIcon className="h-4 w-4 text-primary" />}
            {room.name}
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {room.photos360.length} photo{room.photos360.length !== 1 ? 's' : ''}
            </span>
            {(onNavigateToRoomDetail || onNavigateToAttentionPoints) && (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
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
          <div className="space-y-2">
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

            {canCreateAttentionPoint && onCreateAttentionPoint && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onCreateAttentionPoint}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Signaler un probleme
              </Button>
            )}

            {canEdit && onStartAudioDescription && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onStartAudioDescription}
              >
                <Mic className="h-4 w-4 mr-2" />
                Description audio de la piece
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
