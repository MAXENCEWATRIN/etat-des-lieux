import { RoomCard } from './RoomCard';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import type { Room } from '@shared/types/inspection.types';

interface RoomListProps {
  rooms: Room[];
  canEdit: boolean;
  onUploadPhoto: (roomId: string, file: File) => void;
  onViewPhoto: (photos: { id: string; url: string }[], index: number) => void;
  isUploading: boolean;
  onNavigateToRoomDetail?: (room: Room) => void;
  onStartAudioDescription?: (room: Room) => void;
  onAddElement?: (room: Room) => void;
}

export function RoomList({
  rooms,
  canEdit,
  onUploadPhoto,
  onViewPhoto,
  isUploading,
  onNavigateToRoomDetail,
  onStartAudioDescription,
  onAddElement,
}: RoomListProps) {
  if (!rooms.length) {
    return (
      <EmptyState
        title="Aucune pièce"
        description="Ajoutez des pièces pour documenter l'état des lieux."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rooms.map((room) => (
        <RoomCard
          key={room.id}
          room={room}
          canEdit={canEdit}
          onUploadPhoto={(file) => onUploadPhoto(room.id, file)}
          onViewPhoto={onViewPhoto}
          isUploading={isUploading}
          onNavigateToRoomDetail={
            onNavigateToRoomDetail ? () => onNavigateToRoomDetail(room) : undefined
          }
          onStartAudioDescription={
            onStartAudioDescription ? () => onStartAudioDescription(room) : undefined
          }
          onAddElement={
            onAddElement ? () => onAddElement(room) : undefined
          }
        />
      ))}
    </div>
  );
}
