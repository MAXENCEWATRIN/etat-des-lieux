import { ClipboardList } from 'lucide-react';
import { InspectionCard } from './InspectionCard';
import { LoadingPage } from '@shared/components/feedback/LoadingPage';
import { ErrorFallback } from '@shared/components/feedback/ErrorFallback';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { useInspections } from '../hooks/useInspections';
import type { InspectionListItem } from '@shared/types/inspection.types';

interface InspectionListProps {
  propertyId: string;
  onInspectionClick?: (inspection: InspectionListItem) => void;
}

export function InspectionList({ propertyId, onInspectionClick }: InspectionListProps) {
  const { data: inspections, isLoading, error, refetch } = useInspections(propertyId);

  if (isLoading) {
    return <LoadingPage message="Chargement des états des lieux..." />;
  }

  if (error) {
    return (
      <ErrorFallback
        error={error instanceof Error ? error : null}
        onReset={() => refetch()}
        description="Impossible de charger les états des lieux."
      />
    );
  }

  if (!inspections?.length) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        title="Aucun état des lieux"
        description="Créez votre premier état des lieux pour ce bien."
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {inspections.map((inspection) => (
        <InspectionCard
          key={inspection.id}
          inspection={inspection}
          onClick={
            onInspectionClick ? () => onInspectionClick(inspection) : undefined
          }
        />
      ))}
    </div>
  );
}
