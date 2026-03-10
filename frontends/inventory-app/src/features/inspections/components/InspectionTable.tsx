import { useNavigate } from 'react-router-dom';
import { InspectionStatusBadge } from './InspectionStatusBadge';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import type { InspectionListItem } from '@shared/types/inspection.types';
import type { Property } from '@shared/types/property.types';
import { InspectionType } from '@shared/types/enums';

interface InspectionTableProps {
  inspections: InspectionListItem[];
  properties: Property[];
  isLoading: boolean;
  error: Error | null;
}

export function InspectionTable({
  inspections,
  properties,
  isLoading,
  error,
}: InspectionTableProps) {
  const navigate = useNavigate();

  const getPropertyAddress = (propertyId: string) => {
    const property = properties.find((p) => p.id === propertyId);
    if (!property) return 'Bien inconnu';
    return `${property.address.street}, ${property.address.city}`;
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Erreur de chargement"
        description="Impossible de charger les états des lieux."
      />
    );
  }

  if (!inspections.length) {
    return (
      <EmptyState
        title="Aucun état des lieux"
        description="Créez votre premier état des lieux."
      />
    );
  }

  return (
    <div className="rounded-md border">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Bien
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Type
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Statut
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Pieces
              </th>
            </tr>
          </thead>
          <tbody>
            {inspections.map((inspection) => (
              <tr
                key={inspection.id}
                className="border-b last:border-0 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => navigate(`/inspections/${inspection.id}`)}
              >
                <td className="px-4 py-3">
                  <span className="font-medium">
                    {getPropertyAddress(inspection.propertyId)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm">
                    {inspection.type === InspectionType.ENTRY ? 'Entrée' : 'Sortie'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-muted-foreground">
                    {inspection.scheduledDate
                      ? new Date(inspection.scheduledDate).toLocaleDateString('fr-FR')
                      : '-'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <InspectionStatusBadge status={inspection.status} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm">{inspection.roomCount}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
