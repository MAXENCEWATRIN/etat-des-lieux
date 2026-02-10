import { Link } from 'react-router-dom';
import { Plus, Building2 } from 'lucide-react';
import { Button } from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { PropertyList, PropertyForm } from '@features/properties';
import { useProperties, useCreateProperty } from '@features/properties';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@shared/components/ui';
import { getErrorMessage } from '@core/api/client';
import { useState } from 'react';
import type { CreatePropertyInput } from '@shared/types/property.types';

export function PropertiesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { data: properties, isLoading, error } = useProperties();
  const createProperty = useCreateProperty();

  const handleCreateProperty = async (data: CreatePropertyInput) => {
    try {
      await createProperty.mutateAsync(data);
      setIsDialogOpen(false);
      toast({
        title: 'Bien cree',
        description: 'Le bien immobilier a ete ajoute avec succes.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur de creation',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Biens immobiliers</h1>
            <p className="text-muted-foreground">
              Gerez vos biens et leurs inspections
            </p>
          </div>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau bien
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Ajouter un bien</DialogTitle>
            </DialogHeader>
            <PropertyForm
              onSubmit={handleCreateProperty}
              isLoading={createProperty.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <PropertyList
        properties={properties ?? []}
        isLoading={isLoading}
        error={error}
        renderActions={(property) => (
          <Link to={`/properties/${property.id}`}>
            <Button variant="outline" size="sm">
              Voir details
            </Button>
          </Link>
        )}
      />
    </div>
  );
}
