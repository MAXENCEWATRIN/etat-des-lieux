import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@shared/components/ui';
import { InspectionForm } from '@features/inspections';
import { useProperties } from '@features/properties';
import { useCreateInspection } from '@features/inspections';
import type { CreateInspectionInput } from '@shared/types/inspection.types';

export function InspectionFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPropertyId = searchParams.get('propertyId');

  const { data: properties, isLoading: propertiesLoading } = useProperties();
  const createInspection = useCreateInspection();

  const handleSubmit = async (data: CreateInspectionInput) => {
    const result = await createInspection.mutateAsync(data);
    navigate(`/inspections/${result.inspectionId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/inspections">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <ClipboardList className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Nouvel etat des lieux</h1>
            <p className="text-muted-foreground">
              Creez une nouvelle inspection
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-xl">
        <InspectionForm
          properties={properties ?? []}
          defaultPropertyId={preselectedPropertyId ?? undefined}
          onSubmit={handleSubmit}
          isLoading={createInspection.isPending || propertiesLoading}
        />
      </div>
    </div>
  );
}
