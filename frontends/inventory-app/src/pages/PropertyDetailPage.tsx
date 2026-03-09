import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Ruler, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Badge } from '@shared/components/ui/Badge';
import { toast } from '@shared/components/ui/Toast';
import { useProperty, useDeleteProperty, useUpdateProperty, PropertyInfoSections } from '@features/properties';
import { useInspections } from '@features/inspections';
import { InspectionList } from '@features/inspections';
import type { UpdatePropertyInput } from '@shared/types/property.types';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { getErrorMessage } from '@core/api/client';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';
import { PropertyFurnitureSection } from '@features/furniture/components/PropertyFurnitureSection';

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: property, isLoading, error } = useProperty(id!);
  const { data: inspections } = useInspections(id!);
  const deleteProperty = useDeleteProperty();
  const updateProperty = useUpdateProperty();

  const handlePropertyUpdate = async (data: UpdatePropertyInput) => {
    await updateProperty.mutateAsync({ id: id!, data });
  };

  const handleDelete = async () => {
    if (confirm('Etes-vous sur de vouloir supprimer ce bien ?')) {
      try {
        await deleteProperty.mutateAsync(id!);
        toast({
          title: 'Bien supprime',
          description: 'Le bien immobilier a ete supprime.',
          variant: 'success',
        });
        navigate('/properties');
      } catch (error) {
        toast({
          title: 'Erreur de suppression',
          description: getErrorMessage(error),
          variant: 'destructive',
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !property) {
    return (
      <EmptyState
        title="Bien non trouve"
        description="Le bien demande n'existe pas ou a ete supprime."
        action={{
          label: 'Retour a la liste',
          onClick: () => navigate('/properties'),
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/properties">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {property.address.street}
          </h1>
          <p className="text-muted-foreground">
            {property.address.postalCode} {property.address.city}
          </p>
        </div>
        <Button variant="destructive" size="sm" onClick={handleDelete}>
          <Trash2 className="h-4 w-4 mr-2" />
          Supprimer
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Type de bien
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2 flex-wrap">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-medium capitalize">{property.propertyType}</span>
            {property.isFurnished && (
              <Badge variant="secondary" className="text-xs">
                Meublé
              </Badge>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Adresse complete
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm">
              {property.address.street}, {property.address.city}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Surface
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-primary" />
            <span className="font-medium">
              {property.surfaceM2 ? `${property.surfaceM2} m2` : 'Non renseignee'}
            </span>
          </CardContent>
        </Card>
      </div>

      <PropertyInfoSections
        property={property}
        editable={true}
        onUpdate={handlePropertyUpdate}
        isUpdating={updateProperty.isPending}
      />

      {property.roomConfigs && property.roomConfigs.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pieces du bien ({property.roomConfigs.reduce((sum, c) => sum + c.count, 0)})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {property.roomConfigs.map((config) => {
                const roomType = ROOM_TYPE_CONFIGS.find(
                  (r) => r.label === config.type || r.key === config.type
                );
                return (
                  <div key={config.type} className="flex items-center gap-1.5 text-sm">
                    {roomType?.Icon && <roomType.Icon className="h-4 w-4 text-primary" />}
                    <span>{roomType?.label ?? config.type}</span>
                    {config.count > 1 && (
                      <Badge variant="secondary" className="text-xs px-1.5 py-0">
                        x{config.count}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {property.isFurnished && (
        <PropertyFurnitureSection property={property} />
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Etats des lieux</h2>
          <Link to={`/inspections/new?propertyId=${property.id}`}>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Nouvel etat des lieux
            </Button>
          </Link>
        </div>
        {inspections && inspections.length > 0 ? (
          <InspectionList inspections={inspections} isLoading={false} error={null} onInspectionClick={(inspection) => navigate(`/inspections/${inspection.id}`)} />
        ) : (
          <EmptyState
            title="Aucun etat des lieux"
            description="Creez votre premier etat des lieux pour ce bien."
          />
        )}
      </div>
    </div>
  );
}
