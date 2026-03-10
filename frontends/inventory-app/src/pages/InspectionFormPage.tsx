import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { InspectionForm } from '@features/inspections';
import { useProperties } from '@features/properties';
import { useCreateInspection } from '@features/inspections';
import { getErrorMessage } from '@core/api/client';
import type { CreateInspectionInput } from '@shared/types/inspection.types';

export function InspectionFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedPropertyId = searchParams.get('propertyId');

  const { data: properties, isLoading: propertiesLoading } = useProperties();
  const createInspection = useCreateInspection();

  const handleSubmit = async (data: CreateInspectionInput) => {
    try {
      const result = await createInspection.mutateAsync(data);
      navigate(`/inspections/${result.inspectionId}`);
    } catch (error) {
      toast({
        title: "Erreur de creation",
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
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
            <h1 className="text-2xl font-bold tracking-tight">Nouvel état des lieux</h1>
            <p className="text-muted-foreground">
              Créez une nouvelle inspection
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
