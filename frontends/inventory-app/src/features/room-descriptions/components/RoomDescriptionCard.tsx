import { Clock, FileText } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import type { RoomDescription } from '@shared/types/room-description.types';

interface RoomDescriptionCardProps {
  description: RoomDescription;
  onClick: () => void;
}

function formatDuration(seconds: number | null): string {
  if (seconds === null) return '';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function RoomDescriptionCard({ description, onClick }: RoomDescriptionCardProps) {
  const roomType = getRoomTypeFromName(description.roomName);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : null;

  const displayText = description.improvedTranscription ?? description.rawTranscription;
  const truncated = displayText.length > 120 ? displayText.slice(0, 120) + '...' : displayText;

  return (
    <Card
      className="cursor-pointer hover:shadow-md transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            {RoomIcon ? (
              <RoomIcon className="h-4 w-4 text-primary" />
            ) : (
              <FileText className="h-4 w-4 text-primary" />
            )}
            {description.roomName}
          </CardTitle>
          {description.audioDurationSeconds !== null && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDuration(description.audioDurationSeconds)}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-3">
          {truncated}
        </p>
        <p className="text-xs text-muted-foreground mt-2">
          {new Date(description.createdAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </CardContent>
    </Card>
  );
}
