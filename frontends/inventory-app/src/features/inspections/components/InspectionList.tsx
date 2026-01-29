import { ClipboardList } from 'lucide-react';
import { InspectionCard } from './InspectionCard';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { ErrorFallback } from '@shared/components/feedback/ErrorFallback';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import type { InspectionListItem } from '@shared/types/inspection.types';

interface InspectionListProps {
  inspections: InspectionListItem[];
  isLoading: boolean;
  error: Error | null;
  onInspectionClick?: (inspection: InspectionListItem) => void;
}

export function InspectionList({
  inspections,
  isLoading,
  error,
  onInspectionClick,
}: InspectionListProps) {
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
        description="Impossible de charger les etats des lieux."
      />
    );
  }

  if (!inspections.length) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-8 w-8 text-muted-foreground" />}
        title="Aucun etat des lieux"
        description="Creez votre premier etat des lieux."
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
