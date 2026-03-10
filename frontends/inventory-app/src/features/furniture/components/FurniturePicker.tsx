import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, X, Package } from 'lucide-react';
import { Input } from '@shared/components/ui/Input';
import { Button } from '@shared/components/ui/Button';
import { Badge } from '@shared/components/ui/Badge';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { cn } from '@shared/utils/cn';
import {
  FURNITURE_CATEGORY_CONFIGS,
  FURNITURE_CATEGORY_MAP,
} from '@shared/constants/furniture-categories';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';
import type { RoomConfig } from '@shared/types/property.types';
import type { FurnitureItemInput } from '@shared/types/furniture.types';
import type { FurnitureCategory, FurnitureCatalogItem } from '@shared/types/furniture.types';
import { useFurnitureCatalog } from '../hooks/useFurnitureCatalog';

interface FurniturePickerProps {
  propertyId?: string;
  roomConfigs: RoomConfig[];
  value: FurnitureItemInput[];
  onChange: (items: FurnitureItemInput[]) => void;
}

function buildRoomKey(roomType: string, roomIndex: number): string {
  return `${roomType}::${roomIndex}`;
}

function getRoomLabel(roomType: string, roomIndex: number): string {
  const config = ROOM_TYPE_CONFIGS.find((c) => c.key === roomType);
  const label = config?.label ?? roomType;
  return roomIndex > 0 ? `${label} ${roomIndex + 1}` : label;
}

function getItemsForRoom(
  items: FurnitureItemInput[],
  roomType: string,
  roomIndex: number,
): FurnitureItemInput[] {
  return items.filter(
    (item) => item.roomType === roomType && item.roomIndex === roomIndex,
  );
}

interface CategorySectionProps {
  category: FurnitureCategory;
  roomType: string;
  roomIndex: number;
  selectedItems: FurnitureItemInput[];
  onToggleItem: (item: FurnitureCatalogItem, checked: boolean) => void;
  onQuantityChange: (catalogItemId: string, quantity: number) => void;
  onAddCustom: (label: string) => void;
  onRemoveCustom: (customLabel: string, customIndex: number) => void;
}

function CategorySection({
  category,
  roomType,
  roomIndex,
  selectedItems,
  onToggleItem,
  onQuantityChange,
  onAddCustom,
  onRemoveCustom,
}: CategorySectionProps) {
  const [customLabel, setCustomLabel] = useState('');
  const [isExpanded, setIsExpanded] = useState(selectedItems.length > 0);
  const categoryConfig = FURNITURE_CATEGORY_MAP[category.code];
  const CategoryIcon = categoryConfig?.Icon ?? Package;

  const getSelectedItem = (catalogItemId: string) =>
    selectedItems.find((i) => i.catalogItemId === catalogItemId);

  const handleAddCustom = () => {
    const trimmed = customLabel.trim();
    if (!trimmed) return;
    onAddCustom(trimmed);
    setCustomLabel('');
  };

  const selectedCount = selectedItems.length;

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full flex items-center gap-1.5 px-2.5 py-1.5 bg-muted/20 hover:bg-muted/40 transition-colors text-left"
      >
        <CategoryIcon className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        <span className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">
          {category.label}
        </span>
        {selectedCount > 0 && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
            {selectedCount}
          </Badge>
        )}
        {isExpanded ? (
          <ChevronUp className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        )}
      </button>

      {isExpanded && (
        <div className="space-y-1 px-2.5 pb-2 pt-1">
          {category.items.map((catalogItem) => {
            const selected = getSelectedItem(catalogItem.id);
            return (
              <div
                key={catalogItem.id}
                className={cn(
                  'flex items-center gap-2 rounded-md border px-2.5 py-1.5 transition-colors',
                  selected
                    ? 'border-primary/40 bg-primary/5'
                    : 'border-transparent bg-muted/40 hover:bg-muted/70',
                )}
              >
                <input
                  type="checkbox"
                  id={`${buildRoomKey(roomType, roomIndex)}-${catalogItem.id}`}
                  checked={!!selected}
                  onChange={(e) => onToggleItem(catalogItem, e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-border cursor-pointer"
                />
                <label
                  htmlFor={`${buildRoomKey(roomType, roomIndex)}-${catalogItem.id}`}
                  className="flex-1 text-sm cursor-pointer select-none"
                >
                  {catalogItem.label}
                </label>
                {selected && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onQuantityChange(
                          catalogItem.id,
                          Math.max(1, (selected.expectedQuantity ?? 1) - 1),
                        )
                      }
                      className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="w-5 text-center text-xs font-medium">
                      {selected.expectedQuantity ?? 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onQuantityChange(
                          catalogItem.id,
                          (selected.expectedQuantity ?? 1) + 1,
                        )
                      }
                      className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Custom item for this category */}
          <div className="flex items-center gap-1.5 mt-1">
            <Input
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="Objet personnalisé..."
              className="h-7 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCustom();
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2"
              onClick={handleAddCustom}
              disabled={!customLabel.trim()}
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Show custom items already added */}
          {selectedItems
            .filter((i) => !i.catalogItemId && i.customLabel)
            .map((customItem, idx) => (
              <div
                key={`custom-${idx}`}
                className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1.5"
              >
                <span className="flex-1 text-sm italic">{customItem.customLabel}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      onQuantityChange(
                        `custom-${customItem.customLabel}-${idx}`,
                        Math.max(1, (customItem.expectedQuantity ?? 1) - 1),
                      )
                    }
                    className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-xs font-medium">
                    {customItem.expectedQuantity ?? 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onQuantityChange(
                        `custom-${customItem.customLabel}-${idx}`,
                        (customItem.expectedQuantity ?? 1) + 1,
                      )
                    }
                    className="h-5 w-5 rounded border border-border bg-background text-xs font-bold hover:bg-muted flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveCustom(customItem.customLabel!, idx)}
                  className="text-muted-foreground hover:text-destructive"
                  aria-label="Supprimer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

interface RoomFurniturePickerProps {
  roomType: string;
  roomIndex: number;
  catalog: FurnitureCategory[];
  selectedItems: FurnitureItemInput[];
  onChange: (roomType: string, roomIndex: number, items: FurnitureItemInput[]) => void;
}

function RoomFurniturePicker({
  roomType,
  roomIndex,
  catalog,
  selectedItems,
  onChange,
}: RoomFurniturePickerProps) {
  const handleToggleItem = (catalogItem: FurnitureCatalogItem, checked: boolean) => {
    if (checked) {
      onChange(roomType, roomIndex, [
        ...selectedItems,
        {
          roomType,
          roomIndex,
          catalogItemId: catalogItem.id,
          expectedQuantity: 1,
        },
      ]);
    } else {
      onChange(
        roomType,
        roomIndex,
        selectedItems.filter((i) => i.catalogItemId !== catalogItem.id),
      );
    }
  };

  const handleQuantityChange = (catalogItemId: string, quantity: number) => {
    onChange(
      roomType,
      roomIndex,
      selectedItems.map((i) =>
        i.catalogItemId === catalogItemId ? { ...i, expectedQuantity: quantity } : i,
      ),
    );
  };

  const handleAddCustom = (_categoryCode: string, label: string) => {
    onChange(roomType, roomIndex, [
      ...selectedItems,
      {
        roomType,
        roomIndex,
        customLabel: label,
        expectedQuantity: 1,
      },
    ]);
  };

  const handleRemoveCustom = (customLabel: string, customIndex: number) => {
    let removeCount = 0;
    onChange(
      roomType,
      roomIndex,
      selectedItems.filter((i) => {
        if (!i.catalogItemId && i.customLabel === customLabel) {
          if (removeCount === customIndex) {
            removeCount++;
            return false;
          }
          removeCount++;
        }
        return true;
      }),
    );
  };

  // Separate catalog by matching category to FURNITURE_CATEGORY_CONFIGS order
  const orderedCatalog = FURNITURE_CATEGORY_CONFIGS.map((config) =>
    catalog.find((cat) => cat.code === config.code),
  ).filter((cat): cat is FurnitureCategory => !!cat);

  const otherCats = catalog.filter(
    (cat) => !FURNITURE_CATEGORY_CONFIGS.find((c) => c.code === cat.code),
  );

  return (
    <div className="space-y-3 pt-1">
      {[...orderedCatalog, ...otherCats].map((category) => {
        const categoryItems = selectedItems.filter((i) => {
          if (i.catalogItemId) {
            return category.items.some((ci) => ci.id === i.catalogItemId);
          }
          // Custom items shown in AUTRE category
          return !i.catalogItemId && category.code === 'AUTRE';
        });

        return (
          <CategorySection
            key={category.code}
            category={category}
            roomType={roomType}
            roomIndex={roomIndex}
            selectedItems={categoryItems}
            onToggleItem={handleToggleItem}
            onQuantityChange={handleQuantityChange}
            onAddCustom={(label) => handleAddCustom(category.code, label)}
            onRemoveCustom={handleRemoveCustom}
          />
        );
      })}

      {/* Global custom item (AUTRE category) if not present */}
      {!catalog.find((c) => c.code === 'AUTRE') && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wide pt-1">
            <Package className="h-3.5 w-3.5" />
            Autre
          </div>
          <div className="flex items-center gap-1.5">
            <Input
              placeholder="Objet personnalisé..."
              className="h-7 text-xs"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const input = e.currentTarget;
                  const trimmed = input.value.trim();
                  if (trimmed) {
                    handleAddCustom('AUTRE', trimmed);
                    input.value = '';
                  }
                }
              }}
            />
          </div>
        </div>
      )}

      {/* Custom items removal for RoomFurniturePicker */}
      {selectedItems
        .filter((i) => !i.catalogItemId && i.customLabel)
        .map((customItem, idx) => {
          // Already rendered in CategorySection for AUTRE; skip duplicate render
          // Only show here if no AUTRE catalog category exists
          if (catalog.find((c) => c.code === 'AUTRE')) return null;
          return (
            <div
              key={`global-custom-${idx}`}
              className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-2.5 py-1.5"
            >
              <span className="flex-1 text-sm italic">{customItem.customLabel}</span>
              <span className="text-xs text-muted-foreground">
                {customItem.expectedQuantity}x
              </span>
              <button
                type="button"
                onClick={() => handleRemoveCustom(customItem.customLabel!, idx)}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
    </div>
  );
}

export function FurniturePicker({
  propertyId,
  roomConfigs,
  value,
  onChange,
}: FurniturePickerProps) {
  // Use '_' as a dummy ID since the catalog endpoint ignores the property ID
  const catalogId = propertyId ?? '_';
  const { data: catalog = [], isLoading } = useFurnitureCatalog(catalogId);

  const [expandedRooms, setExpandedRooms] = useState<Set<string>>(new Set());

  const toggleRoom = (key: string) => {
    setExpandedRooms((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  // Build room list from roomConfigs (expanding count)
  const rooms: { roomType: string; roomIndex: number }[] = [];
  for (const config of roomConfigs) {
    for (let i = 0; i < config.count; i++) {
      rooms.push({ roomType: config.type, roomIndex: i });
    }
  }

  const handleRoomItemsChange = (
    roomType: string,
    roomIndex: number,
    roomItems: FurnitureItemInput[],
  ) => {
    // Replace items for this room, keep items for other rooms
    const otherItems = value.filter(
      (item) => !(item.roomType === roomType && item.roomIndex === roomIndex),
    );
    onChange([...otherItems, ...roomItems]);
  };

  if (rooms.length === 0) {
    return (
      <div className="text-sm text-muted-foreground py-3 px-1">
        Configurez d'abord les pièces du bien pour affecter du mobilier.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {isLoading && (
        <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
          <LoadingSpinner size="sm" />
          Chargement du catalogue...
        </div>
      )}

      {rooms.map(({ roomType, roomIndex }) => {
        const key = buildRoomKey(roomType, roomIndex);
        const isExpanded = expandedRooms.has(key);
        const roomItems = getItemsForRoom(value, roomType, roomIndex);
        const itemCount = roomItems.length;
        const RoomConfig = ROOM_TYPE_CONFIGS.find((c) => c.key === roomType);
        const RoomIcon = RoomConfig?.Icon;

        return (
          <div
            key={key}
            className="rounded-lg border border-border overflow-hidden"
          >
            <button
              type="button"
              onClick={() => toggleRoom(key)}
              className="w-full flex items-center gap-2 px-3 py-2.5 bg-muted/30 hover:bg-muted/50 transition-colors text-left"
            >
              {RoomIcon && <RoomIcon className="h-4 w-4 text-primary flex-shrink-0" />}
              <span className="flex-1 text-sm font-medium">
                {getRoomLabel(roomType, roomIndex)}
              </span>
              {itemCount > 0 && (
                <Badge variant="secondary" className="text-xs px-1.5 py-0">
                  {itemCount}
                </Badge>
              )}
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              )}
            </button>

            {isExpanded && !isLoading && (
              <div className="px-3 pb-3">
                <RoomFurniturePicker
                  roomType={roomType}
                  roomIndex={roomIndex}
                  catalog={catalog}
                  selectedItems={roomItems}
                  onChange={handleRoomItemsChange}
                />
              </div>
            )}
          </div>
        );
      })}

      {value.length > 0 && (
        <p className="text-xs text-muted-foreground pt-1">
          {value.length} objet{value.length > 1 ? 's' : ''} configuré{value.length > 1 ? 's' : ''} au total
        </p>
      )}
    </div>
  );
}
