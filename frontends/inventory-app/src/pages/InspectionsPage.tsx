import { Link } from 'react-router-dom';
import { Plus, ClipboardList } from 'lucide-react';
import { Button } from '@shared/components/ui';
import { InspectionFilters, InspectionTable } from '@features/inspections';
import { useProperties } from '@features/properties';
import { useAllInspections } from '@features/inspections/hooks/useAllInspections';
import { useState } from 'react';
import type { InspectionStatus, InspectionType } from '@shared/types/enums';

export function InspectionsPage() {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<InspectionStatus | null>(null);
  const [selectedType, setSelectedType] = useState<InspectionType | null>(null);

  const { data: properties } = useProperties();
  const { data: inspections, isLoading, error } = useAllInspections(
    properties?.map(p => p.id) ?? []
  );

  const filteredInspections = inspections?.filter((inspection) => {
    if (selectedPropertyId && inspection.propertyId !== selectedPropertyId) {
      return false;
    }
    if (selectedStatus && inspection.status !== selectedStatus) {
      return false;
    }
    if (selectedType && inspection.type !== selectedType) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">États des lieux</h1>
            <p className="text-muted-foreground">
              Gérez vos inspections immobilières
            </p>
          </div>
        </div>
        <Link to="/inspections/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouvel état des lieux
          </Button>
        </Link>
      </div>

      <InspectionFilters
        properties={properties ?? []}
        selectedPropertyId={selectedPropertyId}
        onPropertyChange={setSelectedPropertyId}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
      />

      <InspectionTable
        inspections={filteredInspections ?? []}
        properties={properties ?? []}
        isLoading={isLoading}
        error={error}
      />
    </div>
  );
}
