import { Building2 } from 'lucide-react';
import { PropertyCard } from './PropertyCard';
import { LoadingPage } from '@shared/components/feedback/LoadingPage';
import { ErrorFallback } from '@shared/components/feedback/ErrorFallback';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { useProperties } from '../hooks/useProperties';
import type { Property } from '@shared/types/property.types';

interface PropertyListProps {
  onPropertyClick?: (property: Property) => void;
}

export function PropertyList({ onPropertyClick }: PropertyListProps) {
  const { data: properties, isLoading, error, refetch } = useProperties();

  if (isLoading) {
    return <LoadingPage message="Chargement des biens..." />;
  }

  if (error) {
    return (
      <ErrorFallback
        error={error instanceof Error ? error : null}
        onReset={() => refetch()}
        description="Impossible de charger la liste des biens."
      />
    );
  }

  if (!properties?.length) {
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
        <PropertyCard
          key={property.id}
          property={property}
          onClick={onPropertyClick ? () => onPropertyClick(property) : undefined}
        />
      ))}
    </div>
  );
}
