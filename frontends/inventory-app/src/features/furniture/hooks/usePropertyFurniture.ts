import { useQuery } from '@tanstack/react-query';
import { furnitureApi } from '../api/furniture.api';

export const propertyFurnitureKeys = {
  all: ['property-furniture'] as const,
  byProperty: (propertyId: string) =>
    [...propertyFurnitureKeys.all, propertyId] as const,
};

export function usePropertyFurniture(propertyId: string) {
  return useQuery({
    queryKey: propertyFurnitureKeys.byProperty(propertyId),
    queryFn: () => furnitureApi.getPropertyFurniture(propertyId),
    enabled: !!propertyId,
  });
}
