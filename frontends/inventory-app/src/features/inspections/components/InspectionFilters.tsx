import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import type { Property } from '@shared/types/property.types';
import { InspectionStatus, InspectionType } from '@shared/types/enums';

interface InspectionFiltersProps {
  properties: Property[];
  selectedPropertyId: string | null;
  onPropertyChange: (propertyId: string | null) => void;
  selectedStatus: InspectionStatus | null;
  onStatusChange: (status: InspectionStatus | null) => void;
  selectedType: InspectionType | null;
  onTypeChange: (type: InspectionType | null) => void;
}

export function InspectionFilters({
  properties,
  selectedPropertyId,
  onPropertyChange,
  selectedStatus,
  onStatusChange,
  selectedType,
  onTypeChange,
}: InspectionFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <div className="w-full sm:w-64">
        <Select
          value={selectedPropertyId ?? 'all'}
          onValueChange={(value) =>
            onPropertyChange(value === 'all' ? null : value)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtrer par bien" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les biens</SelectItem>
            {properties.map((property) => (
              <SelectItem key={property.id} value={property.id}>
                {property.address.street}, {property.address.city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="w-full sm:w-48">
        <Select
          value={selectedType ?? 'all'}
          onValueChange={(value) =>
            onTypeChange(value === 'all' ? null : (value as InspectionType))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtrer par type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les types</SelectItem>
            <SelectItem value={InspectionType.ENTRY}>Entrée</SelectItem>
            <SelectItem value={InspectionType.EXIT}>Sortie</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="w-full sm:w-48">
        <Select
          value={selectedStatus ?? 'all'}
          onValueChange={(value) =>
            onStatusChange(value === 'all' ? null : (value as InspectionStatus))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value={InspectionStatus.IN_PROGRESS}>En cours</SelectItem>
            <SelectItem value={InspectionStatus.COMPLETED}>Terminé</SelectItem>
            <SelectItem value={InspectionStatus.SIGNED}>Signé</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
