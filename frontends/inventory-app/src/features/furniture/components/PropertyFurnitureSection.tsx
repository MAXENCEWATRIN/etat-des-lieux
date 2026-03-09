import { useState } from 'react';
import { Package, Pencil, Plus } from 'lucide-react';
import { Button } from '@shared/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui/Card';
import { Badge } from '@shared/components/ui/Badge';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { getErrorMessage } from '@core/api/client';
import { cn } from '@shared/utils/cn';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';
import {
  FURNITURE_CATEGORY_MAP,
  FURNITURE_CATEGORY_CONFIGS,
} from '@shared/constants/furniture-categories';
import type { Property } from '@shared/types/property.types';
import type { PropertyFurnitureItem, FurnitureItemInput } from '@shared/types/furniture.types';
import { usePropertyFurniture } from '../hooks/usePropertyFurniture';
import { useSavePropertyFurniture } from '../hooks/useFurnitureMutations';
import { FurniturePicker } from './FurniturePicker';

interface PropertyFurnitureSectionProps {
  property: Property;
}

function getRoomLabel(roomType: string, roomIndex: number): string {
  const config = ROOM_TYPE_CONFIGS.find((c) => c.key === roomType || c.label === roomType);
  const label = config?.label ?? roomType;
  return roomIndex > 0 ? `${label} ${roomIndex + 1}` : label;
}

function groupByRoom(items: PropertyFurnitureItem[]): Map<string, PropertyFurnitureItem[]> {
  const map = new Map<string, PropertyFurnitureItem[]>();
  for (const item of items) {
    const key = `${item.roomType}::${item.roomIndex}`;
    const existing = map.get(key);
    if (existing) {
      existing.push(item);
    } else {
      map.set(key, [item]);
    }
  }
  return map;
}

function toInputs(items: PropertyFurnitureItem[]): FurnitureItemInput[] {
  return items.map((item) => ({
    roomType: item.roomType,
    roomIndex: item.roomIndex,
    catalogItemId: item.catalogItemId ?? undefined,
    customLabel: item.customLabel ?? undefined,
    expectedQuantity: item.expectedQuantity,
  }));
}

export function PropertyFurnitureSection({ property }: PropertyFurnitureSectionProps) {
  const { data: furnitureItems = [], isLoading } = usePropertyFurniture(property.id);
  const saveMutation = useSavePropertyFurniture();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItems, setEditItems] = useState<FurnitureItemInput[]>([]);

  const handleOpenModal = () => {
    setEditItems(toInputs(furnitureItems));
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({
        propertyId: property.id,
        items: editItems,
      });
      setIsModalOpen(false);
      toast({
        title: 'Mobilier enregistre',
        description: `${editItems.length} objet${editItems.length > 1 ? 's' : ''} configure${editItems.length > 1 ? 's' : ''}.`,
        variant: 'success',
      });
    } catch (err) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(err),
        variant: 'destructive',
      });
    }
  };

  const roomsByKey = groupByRoom(furnitureItems);
  const totalItems = furnitureItems.length;

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              Mobilier
              {totalItems > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {totalItems} objet{totalItems > 1 ? 's' : ''}
                </Badge>
              )}
            </CardTitle>
            <Button size="sm" variant="outline" onClick={handleOpenModal}>
              {totalItems > 0 ? (
                <>
                  <Pencil className="h-3.5 w-3.5 mr-1.5" />
                  Modifier
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Configurer le mobilier
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center gap-2 py-3 text-sm text-muted-foreground">
              <LoadingSpinner size="sm" />
              Chargement...
            </div>
          ) : totalItems === 0 ? (
            <p className="text-sm text-muted-foreground py-2">
              Aucun mobilier configure. Cliquez sur "Configurer le mobilier" pour ajouter des objets.
            </p>
          ) : (
            <div className="space-y-4">
              {[...roomsByKey.entries()].map(([key, items]) => {
                const [roomType, roomIndexStr] = key.split('::');
                const roomIndex = parseInt(roomIndexStr, 10);
                const roomConfig = ROOM_TYPE_CONFIGS.find(
                  (r) => r.key === roomType || r.label === roomType,
                );
                const RoomIcon = roomConfig?.Icon;

                // Group items by category
                const byCategory = new Map<string, PropertyFurnitureItem[]>();
                for (const item of items) {
                  const cat = item.categoryCode || 'AUTRE';
                  const existing = byCategory.get(cat);
                  if (existing) existing.push(item);
                  else byCategory.set(cat, [item]);
                }

                const orderedCats = [
                  ...FURNITURE_CATEGORY_CONFIGS.map((c) => c.code).filter((c) => byCategory.has(c)),
                  ...[...byCategory.keys()].filter(
                    (c) => !FURNITURE_CATEGORY_CONFIGS.find((cfg) => cfg.code === c),
                  ),
                ];

                return (
                  <div key={key}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      {RoomIcon && <RoomIcon className="h-4 w-4 text-primary" />}
                      <span className="text-sm font-medium">
                        {getRoomLabel(roomType, roomIndex)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({items.length})
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-5">
                      {orderedCats.map((catCode) => {
                        const catItems = byCategory.get(catCode)!;
                        const catConfig = FURNITURE_CATEGORY_MAP[catCode];
                        const CatIcon = catConfig?.Icon ?? Package;

                        return catItems.map((item) => (
                          <div
                            key={item.id}
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs',
                              'border-border bg-muted/40',
                            )}
                          >
                            <CatIcon className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                            <span className="truncate max-w-[140px]">
                              {item.itemLabel || item.customLabel}
                            </span>
                            {item.expectedQuantity > 1 && (
                              <Badge
                                variant="secondary"
                                className="text-[10px] px-1 py-0 h-4 min-w-[1rem] flex items-center justify-center"
                              >
                                {item.expectedQuantity}
                              </Badge>
                            )}
                          </div>
                        ));
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={(open) => !saveMutation.isPending && setIsModalOpen(open)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Inventaire du mobilier</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <FurniturePicker
              propertyId={property.id}
              roomConfigs={property.roomConfigs}
              value={editItems}
              onChange={setEditItems}
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={saveMutation.isPending}
            >
              Annuler
            </Button>
            <Button onClick={handleSave} disabled={saveMutation.isPending}>
              {saveMutation.isPending && <LoadingSpinner size="sm" className="mr-2" />}
              Enregistrer ({editItems.length} objet{editItems.length > 1 ? 's' : ''})
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
