import { MapPin, Image } from 'lucide-react';
import type { InspectionReportRoom } from '@shared/types/inspection.types';
import type { ElementsByNatureGroup, RoomElement } from '@shared/types/element.types';
import { ElementConditionLabels } from '@shared/types/enums';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';

interface ReportRoomSectionProps {
  room: InspectionReportRoom;
}

function getConditionColorClass(condition: string): string {
  switch (condition) {
    case 'BON':
      return 'bg-green-100 text-green-800';
    case 'USAGE':
      return 'bg-yellow-100 text-yellow-800';
    case 'DEGRADE':
      return 'bg-orange-100 text-orange-800';
    case 'HORS_SERVICE':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

function ElementRow({ element }: { element: RoomElement }) {
  return (
    <div className="rounded-md border border-border bg-muted/30 px-3 py-2 print:border-gray-200">
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{element.typeLabel}</p>
          {element.description && (
            <p className="text-xs text-muted-foreground mt-0.5">{element.description}</p>
          )}
        </div>
        <span
          className={`inline-flex flex-shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium ${getConditionColorClass(element.condition)}`}
        >
          {ElementConditionLabels[element.condition] ?? element.condition}
        </span>
      </div>
      {element.photos && element.photos.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {element.photos.map((photo) => (
            <div
              key={photo.id}
              className="h-16 w-16 rounded border border-border overflow-hidden bg-muted print:h-20 print:w-20"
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
    </div>
  );
}

function NatureGroupSection({ group }: { group: ElementsByNatureGroup }) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {group.natureLabel} ({group.elements.length})
      </p>
      <div className="space-y-1">
        {group.elements.map((element) => (
          <ElementRow key={element.id} element={element} />
        ))}
      </div>
    </div>
  );
}

export function ReportRoomSection({ room }: ReportRoomSectionProps) {
  const roomType = getRoomTypeFromName(room.name);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : MapPin;

  const totalElements = room.elementsByNature.reduce(
    (acc, group) => acc + group.elements.length,
    0
  );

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

      {room.photos360.length === 0 && !room.enrichedConsolidationText && totalElements === 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
          <Image className="h-4 w-4" />
          <span>Aucune donnee pour cette piece.</span>
        </div>
      )}

      {totalElements > 0 && (
        <div className="space-y-3">
          {room.elementsByNature.map((group) => (
            <NatureGroupSection key={group.natureCode} group={group} />
          ))}
        </div>
      )}
    </section>
  );
}
