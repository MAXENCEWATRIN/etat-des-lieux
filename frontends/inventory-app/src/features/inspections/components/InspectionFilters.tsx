import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@shared/components/ui';
import type { Property } from '@shared/types/property.types';
import { InspectionStatus } from '@shared/types/enums';

interface InspectionFiltersProps {
  properties: Property[];
  selectedPropertyId: string | null;
  onPropertyChange: (propertyId: string | null) => void;
  selectedStatus: InspectionStatus | null;
  onStatusChange: (status: InspectionStatus | null) => void;
}

export function InspectionFilters({
  properties,
  selectedPropertyId,
  onPropertyChange,
  selectedStatus,
  onStatusChange,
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
            <SelectItem value={InspectionStatus.DRAFT}>Brouillon</SelectItem>
            <SelectItem value={InspectionStatus.IN_PROGRESS}>En cours</SelectItem>
            <SelectItem value={InspectionStatus.COMPLETED}>Termine</SelectItem>
            <SelectItem value={InspectionStatus.SIGNED}>Signe</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
