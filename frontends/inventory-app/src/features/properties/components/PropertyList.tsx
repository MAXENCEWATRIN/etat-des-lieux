import { Building2 } from 'lucide-react';
import { PropertyCard } from './PropertyCard';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { ErrorFallback } from '@shared/components/feedback/ErrorFallback';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import type { Property } from '@shared/types/property.types';
import type { ReactNode } from 'react';

interface PropertyListProps {
  properties: Property[];
  isLoading: boolean;
  error: Error | null;
  onPropertyClick?: (property: Property) => void;
  renderActions?: (property: Property) => ReactNode;
}

export function PropertyList({
  properties,
  isLoading,
  error,
  onPropertyClick,
  renderActions,
}: PropertyListProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorFallback
        error={error}
        description="Impossible de charger la liste des biens."
      />
    );
  }

  if (!properties.length) {
    return (
      <EmptyState
        icon={<Building2 className="h-8 w-8 text-muted-foreground" />}
        title="Aucun bien"
        description="Commencez par ajouter votre premier bien immobilier."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <div key={property.id} className="relative">
          <PropertyCard
            property={property}
            onClick={onPropertyClick ? () => onPropertyClick(property) : undefined}
          />
          {renderActions && (
            <div className="absolute bottom-4 right-4">
              {renderActions(property)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
