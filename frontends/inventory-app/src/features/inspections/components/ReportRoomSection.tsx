import { useState, useCallback } from 'react';
import { MapPin, Image, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent } from '@shared/components/ui';
import type { InspectionReportRoom, InspectionReportFurnitureItem } from '@shared/types/inspection.types';
import type { ElementsByNatureGroup, RoomElement, ElementPhoto } from '@shared/types/element.types';
import { ElementConditionLabels } from '@shared/types/enums';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { getRoomTypeFromName } from '@shared/utils/room-type-from-name';
import { FURNITURE_CONDITION_LABELS } from '@shared/constants/furniture-categories';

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

interface ElementRowProps {
  element: RoomElement;
  onPhotoClick: (photos: ElementPhoto[], index: number) => void;
}

function ElementRow({ element, onPhotoClick }: ElementRowProps) {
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
          {element.photos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onPhotoClick(element.photos!, idx)}
              className="h-16 w-16 rounded border border-border overflow-hidden bg-muted print:h-20 print:w-20 cursor-pointer hover:ring-2 hover:ring-primary transition-shadow"
            >
              <img
                src={photo.thumbnailUrl ?? photo.storageUrl}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface NatureGroupSectionProps {
  group: ElementsByNatureGroup;
  onPhotoClick: (photos: ElementPhoto[], index: number) => void;
}

function NatureGroupSection({ group, onPhotoClick }: NatureGroupSectionProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {group.natureLabel} ({group.elements.length})
      </p>
      <div className="space-y-1">
        {group.elements.map((element) => (
          <ElementRow key={element.id} element={element} onPhotoClick={onPhotoClick} />
        ))}
      </div>
    </div>
  );
}

function FurnitureTable({ items }: { items: InspectionReportFurnitureItem[] }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Inventaire du mobilier ({items.length})
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-1.5 pr-3 font-medium text-muted-foreground">Objet</th>
              <th className="text-center py-1.5 px-2 font-medium text-muted-foreground whitespace-nowrap">Qté att.</th>
              <th className="text-center py-1.5 px-2 font-medium text-muted-foreground whitespace-nowrap">Qté obs.</th>
              <th className="text-left py-1.5 pl-2 font-medium text-muted-foreground">État</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const quantityDiff = item.observedQuantity - item.expectedQuantity;
              const quantityClass =
                quantityDiff < 0
                  ? 'text-red-600 font-semibold'
                  : quantityDiff > 0
                  ? 'text-orange-600 font-semibold'
                  : '';
              return (
                <tr key={item.furnitureItemId} className="border-b border-border/40 last:border-0">
                  <td className="py-1.5 pr-3 text-foreground">{item.label}</td>
                  <td className="py-1.5 px-2 text-center text-muted-foreground">
                    {item.expectedQuantity}
                  </td>
                  <td className={`py-1.5 px-2 text-center ${quantityClass}`}>
                    {item.observedQuantity}
                  </td>
                  <td className="py-1.5 pl-2">
                    <span
                      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-xs font-medium ${getConditionColorClass(item.condition)}`}
                    >
                      {FURNITURE_CONDITION_LABELS[item.condition] ?? item.condition}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface LightboxState {
  photos: ElementPhoto[];
  currentIndex: number;
}

export function ReportRoomSection({ room }: ReportRoomSectionProps) {
  const roomType = getRoomTypeFromName(room.name);
  const RoomIcon = roomType ? ROOM_TYPE_MAP[roomType]?.Icon : MapPin;
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const handlePhotoClick = useCallback((photos: ElementPhoto[], index: number) => {
    setLightbox({ photos, currentIndex: index });
  }, []);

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
        <div className="text-sm leading-relaxed text-muted-foreground space-y-1">
          {room.enrichedConsolidationText.split('\n').filter((l) => l.trim()).map((line, i) => {
            const isBullet = /^\s*-\s/.test(line);
            if (isBullet) {
              return (
                <div key={i} className="flex gap-1.5 ml-2">
                  <span className="text-muted-foreground/60 select-none">•</span>
                  <span>{line.replace(/^\s*-\s*/, '')}</span>
                </div>
              );
            }
            return <p key={i}>{line}</p>;
          })}
        </div>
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
            <NatureGroupSection key={group.natureCode} group={group} onPhotoClick={handlePhotoClick} />
          ))}
        </div>
      )}

      {room.furnitureItems && room.furnitureItems.length > 0 && (
        <FurnitureTable items={room.furnitureItems} />
      )}

      {/* Photo lightbox */}
      <Dialog open={!!lightbox} onOpenChange={(open) => !open && setLightbox(null)}>
        <DialogContent className="max-w-3xl p-0 bg-black/95 border-none [&>button]:text-white [&>button]:hover:bg-white/20">
          {lightbox && (
            <div className="relative flex items-center justify-center min-h-[60vh]">
              <img
                src={lightbox.photos[lightbox.currentIndex]?.storageUrl}
                alt=""
                className="max-h-[80vh] max-w-full object-contain"
              />

              {lightbox.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((s) =>
                        s ? { ...s, currentIndex: (s.currentIndex - 1 + s.photos.length) % s.photos.length } : null
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 transition-colors"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((s) =>
                        s ? { ...s, currentIndex: (s.currentIndex + 1) % s.photos.length } : null
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 transition-colors"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
                    {lightbox.currentIndex + 1} / {lightbox.photos.length}
                  </div>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
