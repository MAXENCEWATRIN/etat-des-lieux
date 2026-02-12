import { Link, useSearchParams } from 'react-router-dom';
import { AlertTriangle, Eye, DoorOpen } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/components/ui';
import { AttentionPointCard } from '@features/attention-points';
import { RoomDescriptionsList } from '@features/room-descriptions';
import { useProperties } from '@features/properties';
import { useAllAttentionPoints } from '@features/attention-points/hooks/useAllAttentionPoints';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { PointStatus } from '@shared/types/enums';

export function AttentionPointsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlPropertyId = searchParams.get('propertyId');
  const urlRoom = searchParams.get('room');

  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(urlPropertyId);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(urlRoom ? decodeURIComponent(urlRoom) : null);
  const [selectedStatus, setSelectedStatus] = useState<PointStatus | null>(null);

  // Sync URL params with state
  useEffect(() => {
    if (urlPropertyId) {
      setSelectedPropertyId(urlPropertyId);
    }
    if (urlRoom) {
      setSelectedRoom(decodeURIComponent(urlRoom));
    }
  }, [urlPropertyId, urlRoom]);

  const updateSearchParams = (propertyId: string | null, room: string | null) => {
    const params: Record<string, string> = {};
    if (propertyId) {
      params.propertyId = propertyId;
    }
    if (room) {
      params.room = encodeURIComponent(room);
    }
    setSearchParams(params);
  };

  const handlePropertyChange = (value: string) => {
    const newPropertyId = value === 'all' ? null : value;
    setSelectedPropertyId(newPropertyId);
    // Reset room filter when property changes
    setSelectedRoom(null);
    updateSearchParams(newPropertyId, null);
  };

  const handleRoomChange = (value: string) => {
    const newRoom = value === 'all' ? null : value;
    setSelectedRoom(newRoom);
    updateSearchParams(selectedPropertyId, newRoom);
  };

  const { data: properties } = useProperties();
  const { data: attentionPoints, isLoading, error } = useAllAttentionPoints(
    properties?.map(p => p.id) ?? []
  );

  // Extract unique room names from attention points (filtered by property if selected)
  const availableRooms = useMemo(() => {
    if (!attentionPoints) return [];

    const pointsForRooms = selectedPropertyId
      ? attentionPoints.filter((p) => p.propertyId === selectedPropertyId)
      : attentionPoints;

    const roomNames = [...new Set(pointsForRooms.map((p) => p.roomName))];
    return roomNames.sort((a, b) => a.localeCompare(b, 'fr'));
  }, [attentionPoints, selectedPropertyId]);

  // Reset room filter if selected room is no longer available
  useEffect(() => {
    if (selectedRoom && availableRooms.length > 0 && !availableRooms.includes(selectedRoom)) {
      setSelectedRoom(null);
      updateSearchParams(selectedPropertyId, null);
    }
  }, [availableRooms, selectedRoom, selectedPropertyId]);

  const filteredPoints = attentionPoints?.filter((point) => {
    if (selectedPropertyId && point.propertyId !== selectedPropertyId) {
      return false;
    }
    if (selectedRoom && point.roomName !== selectedRoom) {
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
            onValueChange={handlePropertyChange}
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
            value={selectedRoom ?? 'all'}
            onValueChange={handleRoomChange}
            disabled={availableRooms.length === 0}
          >
            <SelectTrigger>
              <div className="flex items-center gap-2">
                <DoorOpen className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Filtrer par piece" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                <span className="font-medium">Toutes les pieces</span>
              </SelectItem>
              {availableRooms.map((roomName) => (
                <SelectItem key={roomName} value={roomName}>
                  {roomName}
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

      {/* Room audio descriptions section */}
      {properties && properties.length > 0 && (
        <RoomDescriptionsList
          propertyIds={properties.map((p) => p.id)}
          selectedPropertyId={selectedPropertyId}
          selectedRoom={selectedRoom}
        />
      )}
    </div>
  );
}
