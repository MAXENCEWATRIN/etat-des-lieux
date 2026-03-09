import { useQuery } from '@tanstack/react-query';
import { furnitureApi } from '../api/furniture.api';

export const furnitureCatalogKeys = {
  all: ['furniture-catalog'] as const,
  byProperty: (propertyId: string) =>
    [...furnitureCatalogKeys.all, propertyId] as const,
};

export function useFurnitureCatalog(propertyId: string) {
  return useQuery({
    queryKey: furnitureCatalogKeys.byProperty(propertyId),
    queryFn: () => furnitureApi.getCatalog(propertyId),
    enabled: !!propertyId,
  });
}
