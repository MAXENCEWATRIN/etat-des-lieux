import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, CardContent, CardHeader, CardTitle, ConfirmDialog } from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { InspectionStatusBadge, RoomList, AddRoomDialog, PdfActions, InspectionReportPreview } from '@features/inspections';
import { Photo360Viewer } from '@features/photos';
import { AudioDescriptionDialog } from '@features/room-descriptions';
import { CreateElementDialog } from '@features/elements';
import { SignatureStatusPanel } from '@features/signature';
import { useInspection, useCompleteInspection, useAddRoom, useUploadPhoto } from '@features/inspections';
import { useProperty, useUpdateProperty, PropertyInfoSections } from '@features/properties';
import type { UpdatePropertyInput } from '@shared/types/property.types';
import { useConfigStore } from '@core/stores/config.store';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { getErrorMessage } from '@core/api/client';
import { InspectionType, InspectionStatus } from '@shared/types/enums';
import type { Room } from '@shared/types/inspection.types';

export function InspectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [audioDescriptionRoom, setAudioDescriptionRoom] = useState<Room | null>(null);
  const [elementRoom, setElementRoom] = useState<Room | null>(null);
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    photos: { id: string; url: string }[];
    currentIndex: number;
  }>({ isOpen: false, photos: [], currentIndex: 0 });

  const speechToTextMode = useConfigStore((state) => state.speechToTextMode);

  const { data: inspection, isLoading, error } = useInspection(id!);
  const { data: property } = useProperty(inspection?.propertyId ?? '');
  const completeInspection = useCompleteInspection();
  const updateProperty = useUpdateProperty();

  const handlePropertyUpdate = async (data: UpdatePropertyInput) => {
    if (!property) return;
    await updateProperty.mutateAsync({ id: property.id, data });
  };
  const addRoom = useAddRoom();
  const uploadPhoto = useUploadPhoto();

  const handleComplete = async () => {
    try {
      await completeInspection.mutateAsync(id!);
      setIsCompleteDialogOpen(false);
      toast({
        title: 'Inspection terminée',
        description: "L'inspection a été marquée comme terminée.",
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Erreur',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleAddRoom = async (name: string) => {
    try {
      await addRoom.mutateAsync({
        inspectionId: id!,
        data: { name, orderIndex: inspection?.rooms.length ?? 0 },
      });
      setIsAddRoomOpen(false);
    } catch (error) {
      toast({
        title: "Erreur d'ajout de pièce",
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleUploadPhoto = async (roomId: string, file: File) => {
    try {
      await uploadPhoto.mutateAsync({
        inspectionId: id!,
        roomId,
        file,
      });
    } catch (error) {
      toast({
        title: "Erreur d'upload photo",
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleViewPhoto = (photos: { id: string; url: string }[], index: number) => {
    setViewerState({ isOpen: true, photos, currentIndex: index });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !inspection) {
    return (
      <EmptyState
        title="Inspection non trouvée"
        description="L'inspection demandée n'existe pas ou a été supprimée."
        action={{
          label: 'Retour à la liste',
          onClick: () => navigate('/inspections'),
        }}
      />
    );
  }

  const canEdit = inspection.status === InspectionStatus.IN_PROGRESS;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/inspections">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              État des lieux {inspection.type === InspectionType.ENTRY ? "d'entrée" : 'de sortie'}
            </h1>
            <InspectionStatusBadge status={inspection.status} />
          </div>
          {property && (
            <p className="text-muted-foreground">
              {property.address.street}, {property.address.city}
            </p>
          )}
        </div>
        {canEdit && (
          <Button onClick={() => setIsCompleteDialogOpen(true)}>
            <Check className="h-4 w-4 mr-2" />
            Terminer l'inspection
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-medium">
              {inspection.type === InspectionType.ENTRY ? 'Entrée' : 'Sortie'}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Date prévue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-medium">
              {inspection.scheduledDate
                ? new Date(inspection.scheduledDate).toLocaleDateString('fr-FR')
                : 'Non planifiée'}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pièces
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-medium">{inspection.rooms.length}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Photos 360
            </CardTitle>
          </CardHeader>
          <CardContent>
            <span className="font-medium">
              {inspection.rooms.reduce((acc, room) => acc + room.photos360.length, 0)}
            </span>
          </CardContent>
        </Card>
      </div>

      {property && (
        <PropertyInfoSections
          property={property}
          editable={canEdit}
          onUpdate={handlePropertyUpdate}
          isUpdating={updateProperty.isPending}
        />
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Pièces</h2>
          {canEdit && (
            <div title={inspection.canAddRoom === false ? "Il n'est pas possible de renseigner une nouvelle pièce" : undefined}>
              <Button
                size="sm"
                onClick={() => setIsAddRoomOpen(true)}
                disabled={inspection.canAddRoom === false}
              >
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une pièce
              </Button>
            </div>
          )}
        </div>

        <RoomList
          rooms={inspection.rooms}
          canEdit={canEdit}
          onUploadPhoto={handleUploadPhoto}
          onViewPhoto={handleViewPhoto}
          isUploading={uploadPhoto.isPending}
          onNavigateToRoomDetail={(room) => navigate(`/inspections/${id}/rooms/${room.id}`)}
          onStartAudioDescription={
            speechToTextMode === 'whisper'
              ? (room) => setAudioDescriptionRoom(room)
              : undefined
          }
          onAddElement={(room) => setElementRoom(room)}
        />

        <AddRoomDialog
          isOpen={isAddRoomOpen}
          onClose={() => setIsAddRoomOpen(false)}
          onSubmit={handleAddRoom}
          isLoading={addRoom.isPending}
        />

        {elementRoom && (
          <CreateElementDialog
            inspectionId={id!}
            roomId={elementRoom.id}
            open={true}
            onOpenChange={(open) => !open && setElementRoom(null)}
          />
        )}

        {audioDescriptionRoom && (
          <AudioDescriptionDialog
            isOpen={true}
            onClose={() => setAudioDescriptionRoom(null)}
            room={audioDescriptionRoom}
            inspectionId={id!}
          />
        )}
      </div>

      {(inspection.status === InspectionStatus.COMPLETED ||
        inspection.status === InspectionStatus.SIGNED) && (
        <div className="space-y-4">
          <InspectionReportPreview inspectionId={id!} />
        </div>
      )}

      {(inspection.status === InspectionStatus.COMPLETED ||
        inspection.status === InspectionStatus.SIGNED) && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Rapport</h2>
          <PdfActions
            inspectionId={id!}
            existingPdfUrl={inspection.pdfUrl}
          />
        </div>
      )}

      {(inspection.status === InspectionStatus.COMPLETED ||
        inspection.status === InspectionStatus.SIGNED) && (
        <SignatureStatusPanel
          inspectionId={id!}
          inspectionStatus={inspection.status}
          hasPdf={!!inspection.pdfUrl}
          signedPdfUrl={inspection.signedPdfUrl}
          tenantName={
            inspection.tenantFirstName && inspection.tenantLastName
              ? `${inspection.tenantFirstName} ${inspection.tenantLastName}`
              : undefined
          }
          tenantEmail={inspection.tenantEmail ?? undefined}
        />
      )}

      <Photo360Viewer
        imageUrl={viewerState.photos[viewerState.currentIndex]?.url ?? ''}
        isOpen={viewerState.isOpen}
        onClose={() => setViewerState((s) => ({ ...s, isOpen: false }))}
        allPhotos={viewerState.photos}
        currentIndex={viewerState.currentIndex}
        onNavigate={(index) => setViewerState((s) => ({ ...s, currentIndex: index }))}
      />

      <ConfirmDialog
        open={isCompleteDialogOpen}
        onOpenChange={setIsCompleteDialogOpen}
        title="Terminer l'inspection ?"
        description="Cette action est irréversible. La génération du rapport peut prendre quelques instants."
        confirmLabel="Terminer"
        variant="destructive"
        isLoading={completeInspection.isPending}
        onConfirm={handleComplete}
      />
    </div>
  );
}
