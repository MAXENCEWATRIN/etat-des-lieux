import { RoomCard } from './RoomCard';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import type { Room } from '@shared/types/inspection.types';

interface RoomListProps {
  rooms: Room[];
  canEdit: boolean;
  onUploadPhoto: (roomId: string, file: File) => void;
  onViewPhoto: (photos: { id: string; url: string }[], index: number) => void;
  isUploading: boolean;
  canCreateAttentionPoint?: boolean;
  onCreateAttentionPoint?: (room: Room) => void;
  onNavigateToAttentionPoints?: (room: Room) => void;
  onNavigateToRoomDetail?: (room: Room) => void;
  onStartAudioDescription?: (room: Room) => void;
}

export function RoomList({
  rooms,
  canEdit,
  onUploadPhoto,
  onViewPhoto,
  isUploading,
  canCreateAttentionPoint = false,
  onCreateAttentionPoint,
  onNavigateToAttentionPoints,
  onNavigateToRoomDetail,
  onStartAudioDescription,
}: RoomListProps) {
  if (!rooms.length) {
    return (
      <EmptyState
        title="Aucune piece"
        description="Ajoutez des pieces pour documenter l'etat des lieux."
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
          canCreateAttentionPoint={canCreateAttentionPoint}
          onCreateAttentionPoint={
            onCreateAttentionPoint ? () => onCreateAttentionPoint(room) : undefined
          }
          onNavigateToAttentionPoints={
            onNavigateToAttentionPoints ? () => onNavigateToAttentionPoints(room) : undefined
          }
          onNavigateToRoomDetail={
            onNavigateToRoomDetail ? () => onNavigateToRoomDetail(room) : undefined
          }
          onStartAudioDescription={
            onStartAudioDescription ? () => onStartAudioDescription(room) : undefined
          }
        />
      ))}
    </div>
  );
}
