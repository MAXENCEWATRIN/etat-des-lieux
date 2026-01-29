import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { Button } from '@shared/components/ui';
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
        description="Impossible de charger les etats des lieux."
      />
    );
  }

  if (!inspections.length) {
    return (
      <EmptyState
        title="Aucun etat des lieux"
        description="Creez votre premier etat des lieux."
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
              <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {inspections.map((inspection) => (
              <tr key={inspection.id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <span className="font-medium">
                    {getPropertyAddress(inspection.propertyId)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm">
                    {inspection.type === InspectionType.ENTRY ? 'Entree' : 'Sortie'}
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
                <td className="px-4 py-3 text-right">
                  <Link to={`/inspections/${inspection.id}`}>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      Voir
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
