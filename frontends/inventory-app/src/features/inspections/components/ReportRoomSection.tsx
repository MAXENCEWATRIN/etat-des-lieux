import { MapPin, AlertTriangle, Package, Sparkles, HelpCircle, Image } from 'lucide-react';
import { Badge } from '@shared/components/ui';
import type { InspectionReportRoom, InspectionReportAttentionPoint } from '@shared/types/inspection.types';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';

interface ReportRoomSectionProps {
  room: InspectionReportRoom;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'DEGRADATION':
      return AlertTriangle;
    case 'EQUIPMENT':
      return Package;
    case 'CLEANLINESS':
      return Sparkles;
    default:
      return HelpCircle;
  }
}

function getCategoryLabel(category: string): string {
  switch (category) {
    case 'DEGRADATION':
      return 'Degradation';
    case 'EQUIPMENT':
      return 'Equipement';
    case 'CLEANLINESS':
      return 'Proprete';
    default:
      return category;
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'OPEN':
      return 'Ouvert';
    case 'STABLE':
      return 'Stable';
    case 'IMPROVED':
      return 'Ameliore';
    case 'WORSENED':
      return 'Aggrave';
    case 'CLOSED':
      return 'Clos';
    default:
      return status;
  }
}

function getStatusVariant(
  status: string
): 'destructive' | 'warning' | 'success' | 'secondary' {
  switch (status) {
    case 'OPEN':
    case 'WORSENED':
      return 'destructive';
    case 'STABLE':
      return 'warning';
    case 'IMPROVED':
      return 'success';
    default:
      return 'secondary';
  }
}

function AttentionPointRow({ point }: { point: InspectionReportAttentionPoint }) {
  const Icon = getCategoryIcon(point.category);
  return (
    <div className="flex items-start gap-3 rounded-md border border-border bg-muted/30 px-3 py-2 print:border-gray-200">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">{point.description}</p>
      </div>
      <div className="flex flex-shrink-0 items-center gap-1.5">
        <Badge variant="secondary" className="text-xs">
          {getCategoryLabel(point.category)}
        </Badge>
        <Badge variant={getStatusVariant(point.status)} className="text-xs">
          {getStatusLabel(point.status)}
        </Badge>
      </div>
    </div>
  );
}

export function ReportRoomSection({ room }: ReportRoomSectionProps) {
  const roomType = getRoomTypeFromName(room.name);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : MapPin;

  return (
    <section className="space-y-4 print:break-inside-avoid">
      <h3 className="flex items-center gap-2 text-base font-semibold text-foreground border-b border-border pb-2 print:border-gray-300">
        {RoomIcon && <RoomIcon className="h-4 w-4 text-primary flex-shrink-0" />}
        {room.name}
      </h3>

      {room.enrichedConsolidationText && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          {room.enrichedConsolidationText}
        </p>
      )}

      {room.photos360.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 print:grid-cols-4">
          {room.photos360.map((photo) => (
            <div
              key={photo.id}
              className="aspect-square overflow-hidden rounded-md border border-border bg-muted"
            >
              <img
                src={photo.thumbnailUrl ?? photo.storageUrl}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      )}

      {room.photos360.length === 0 && !room.enrichedConsolidationText && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Image className="h-4 w-4" />
          <span>Aucune donnee pour cette piece.</span>
        </div>
      )}

      {room.attentionPoints.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Points d'attention ({room.attentionPoints.length})
          </p>
          <div className="space-y-1.5">
            {room.attentionPoints.map((point) => (
              <AttentionPointRow key={point.id} point={point} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
