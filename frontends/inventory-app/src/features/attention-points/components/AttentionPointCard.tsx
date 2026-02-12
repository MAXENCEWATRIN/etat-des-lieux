import { DoorOpen, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import { AttentionPointStatusBadge } from './AttentionPointStatusBadge';
import { PointCategory } from '@shared/types/enums';
import type { AttentionPoint } from '@shared/types/attention-point.types';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';

interface AttentionPointCardProps {
  point: AttentionPoint;
  onClick?: () => void;
}

const categoryConfig: Record<PointCategory, { label: string }> = {
  [PointCategory.DEGRADATION]: { label: 'Dégradation' },
  [PointCategory.EQUIPMENT]: { label: 'Équipement' },
  [PointCategory.CLEANLINESS]: { label: 'Propreté' },
  [PointCategory.OTHER]: { label: 'Autre' },
};

export function AttentionPointCard({ point, onClick }: AttentionPointCardProps) {
  const { roomName, category, currentStatus, currentDescription, isClosed } = point;
  const categoryInfo = categoryConfig[category];

  const roomType = getRoomTypeFromName(roomName);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : null;

  return (
    <Card
      className={`${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${
        isClosed ? 'opacity-60' : ''
      }`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base font-medium line-clamp-2">
            {currentDescription}
          </CardTitle>
          <AttentionPointStatusBadge status={currentStatus} />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {RoomIcon ? <RoomIcon className="h-4 w-4" /> : <DoorOpen className="h-4 w-4" />}
          <span>{roomName}</span>
        </div>
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-muted-foreground" />
          <Badge variant="outline">{categoryInfo.label}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
