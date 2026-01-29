import { Link } from 'react-router-dom';
import { AlertTriangle, Eye } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/components/ui';
import { AttentionPointCard } from '@features/attention-points';
import { useProperties } from '@features/properties';
import { useAllAttentionPoints } from '@features/attention-points/hooks/useAllAttentionPoints';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { PointStatus } from '@shared/types/enums';

export function AttentionPointsPage() {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<PointStatus | null>(null);

  const { data: properties } = useProperties();
  const { data: attentionPoints, isLoading, error } = useAllAttentionPoints(
    properties?.map(p => p.id) ?? []
  );

  const filteredPoints = attentionPoints?.filter((point) => {
    if (selectedPropertyId && point.propertyId !== selectedPropertyId) {
      return false;
    }
    if (selectedStatus && point.currentStatus !== selectedStatus) {
      return false;
    }
    return true;
  });

  const openCount = attentionPoints?.filter(p => !p.isClosed).length ?? 0;
  const closedCount = attentionPoints?.filter(p => p.isClosed).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Points d'attention</h1>
            <p className="text-muted-foreground">
              Suivez et revisez les points d'attention de vos biens
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold">{attentionPoints?.length ?? 0}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ouverts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-orange-500">{openCount}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Fermes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="text-2xl font-bold text-green-500">{closedCount}</span>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="w-full sm:w-64">
          <Select
            value={selectedPropertyId ?? 'all'}
            onValueChange={(value) => setSelectedPropertyId(value === 'all' ? null : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrer par bien" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les biens</SelectItem>
              {properties?.map((property) => (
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
            onValueChange={(value) => setSelectedStatus(value === 'all' ? null : value as PointStatus)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Filtrer par statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value={PointStatus.OPEN}>Ouvert</SelectItem>
              <SelectItem value={PointStatus.STABLE}>Stable</SelectItem>
              <SelectItem value={PointStatus.IMPROVED}>Ameliore</SelectItem>
              <SelectItem value={PointStatus.WORSENED}>Degrade</SelectItem>
              <SelectItem value={PointStatus.CLOSED}>Ferme</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <EmptyState
          title="Erreur de chargement"
          description="Impossible de charger les points d'attention."
        />
      ) : filteredPoints && filteredPoints.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPoints.map((point) => (
            <div key={point.id} className="relative">
              <AttentionPointCard point={point} />
              {!point.isClosed && (
                <Link
                  to={`/attention-points/${point.id}/review`}
                  className="absolute top-4 right-4"
                >
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4 mr-1" />
                    Reviser
                  </Button>
                </Link>
              )}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Aucun point d'attention"
          description="Les points d'attention seront crees lors des inspections."
        />
      )}
    </div>
  );
}
