import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, MapPin, Ruler, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Badge } from '@shared/components/ui/Badge';
import { toast } from '@shared/components/ui/Toast';
import { useProperty, useDeleteProperty } from '@features/properties';
import { useInspections } from '@features/inspections';
import { useAttentionPoints } from '@features/attention-points';
import { InspectionList } from '@features/inspections';
import { AttentionPointCard } from '@features/attention-points';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { getErrorMessage } from '@core/api/client';
import { ROOM_TYPE_MAP } from '@shared/constants/room-types';
import { RoomType } from '@shared/types/enums';

export function PropertyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: property, isLoading, error } = useProperty(id!);
  const { data: inspections } = useInspections(id!);
  const { data: attentionPoints } = useAttentionPoints(id!);
  const deleteProperty = useDeleteProperty();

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
          <CardContent className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            <span className="font-medium capitalize">{property.propertyType}</span>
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
                const roomType = ROOM_TYPE_MAP[config.type as RoomType];
                if (!roomType) return null;
                const { Icon, label } = roomType;
                return (
                  <div key={config.type} className="flex items-center gap-1.5 text-sm">
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{label}</span>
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

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Points d'attention</h2>
        {attentionPoints && attentionPoints.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {attentionPoints.map((point) => (
              <AttentionPointCard key={point.id} point={point} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Aucun point d'attention"
            description="Les points d'attention seront crees lors des inspections."
          />
        )}
      </div>
    </div>
  );
}
