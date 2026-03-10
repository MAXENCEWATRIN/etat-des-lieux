import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { ElementsByNatureGroup } from '@shared/types/element.types';
import { ElementCard } from './ElementCard';

interface NatureGroupProps {
  group: ElementsByNatureGroup;
  onUploadPhoto?: (elementId: string, file: File) => void;
  isUploadingPhoto?: boolean;
}

function NatureGroup({ group, onUploadPhoto, isUploadingPhoto }: NatureGroupProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="rounded-lg border border-border bg-card">
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/30"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{group.natureLabel}</span>
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
            {group.elements.length}
          </span>
        </div>
        {isOpen ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {isOpen && group.elements.length > 0 && (
        <div className="space-y-2 px-4 pb-4">
          {group.elements.map((element) => (
            <ElementCard
              key={element.id}
              element={element}
              onUploadPhoto={onUploadPhoto}
              isUploadingPhoto={isUploadingPhoto}
            />
          ))}
        </div>
      )}

      {isOpen && group.elements.length === 0 && (
        <p className="px-4 pb-4 text-sm text-muted-foreground">
          Aucun élément dans cette catégorie.
        </p>
      )}
    </div>
  );
}

interface ElementsListProps {
  groups: ElementsByNatureGroup[];
  onUploadPhoto?: (elementId: string, file: File) => void;
  isUploadingPhoto?: boolean;
}

export function ElementsList({ groups, onUploadPhoto, isUploadingPhoto }: ElementsListProps) {
  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        Aucun élément enregistré pour cette pièce.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {groups.map((group) => (
        <NatureGroup
          key={group.natureCode}
          group={group}
          onUploadPhoto={onUploadPhoto}
          isUploadingPhoto={isUploadingPhoto}
        />
      ))}
    </div>
  );
}
