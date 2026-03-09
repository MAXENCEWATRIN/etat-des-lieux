import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, Image, Plus } from 'lucide-react';
import { Button } from '@shared/components/ui';
import { Badge } from '@shared/components/ui/Badge';
import { toast } from '@shared/components/ui/Toast';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { getErrorMessage } from '@core/api/client';
import { Photo360Viewer } from '@features/photos';
import { Photo360Thumbnail } from '@features/photos';
import {
  useRoomDetail,
  useFinalizeRoom,
  useCancelRoomFinalize,
  useApplyRoomElements,
  useFreezeRoom,
} from '@features/room-detail/hooks';
import {
  RoomStatusBadge,
  ConfirmationModal,
  ConsolidationTextSection,
  AudioSegmentList,
  AudioRecorderInline,
  ReviewElementsModal,
} from '@features/room-detail/components';
import { ElementsList, CreateElementDialog } from '@features/elements';
import { useElementsByNature, useUploadElementPhoto } from '@features/elements';
import { useInspection } from '@features/inspections';
import { useProperty } from '@features/properties';
import { FurnitureItemsList } from '@features/furniture/components/FurnitureItemsList';
import { usePropertyFurniture } from '@features/furniture/hooks/usePropertyFurniture';
import { furnitureApi } from '@features/furniture/api/furniture.api';
import { ROOM_TYPE_CONFIGS } from '@shared/constants/room-types';
import type { FinalizeRoomResponse, ApplyElementAction } from '@shared/types/room-detail.types';
import type { FurnitureCandidate } from '@shared/types/furniture.types';

function getRoomTypeAndIndex(roomName: string): { roomType: string; roomIndex: number } {
  // Extract trailing number: "Chambre 2" → number=2, baseName="Chambre"
  const trailingMatch = /^(.+?)\s+(\d+)$/.exec(roomName.trim());
  const baseName = trailingMatch ? trailingMatch[1].trim() : roomName.trim();
  const roomIndex = trailingMatch ? parseInt(trailingMatch[2], 10) - 1 : 0;

  // Match base name to ROOM_TYPE_CONFIGS label (case-insensitive, accent-insensitive)
  const normalize = (s: string) =>
    s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const normalizedBase = normalize(baseName);
  const config = ROOM_TYPE_CONFIGS.find((c) => normalize(c.label) === normalizedBase);

  return { roomType: config?.key ?? baseName, roomIndex };
}

export function RoomDetailPage() {
  const { inspectionId, roomId } = useParams<{ inspectionId: string; roomId: string }>();
  const navigate = useNavigate();

  const [confirmModal, setConfirmModal] = useState<'freeze' | null>(null);
  const [isCreateElementOpen, setIsCreateElementOpen] = useState(false);
  const [reviewData, setReviewData] = useState<FinalizeRoomResponse | null>(null);
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    photos: { id: string; url: string }[];
    currentIndex: number;
  }>({ isOpen: false, photos: [], currentIndex: 0 });

  const { data, isLoading, error } = useRoomDetail(inspectionId!, roomId!);
  const { data: elementsByNature = [] } = useElementsByNature(inspectionId!, roomId!);
  const { data: inspection } = useInspection(inspectionId!);
  const { data: property } = useProperty(inspection?.propertyId ?? '');
  const isFurnished = property?.isFurnished ?? false;
  const { data: propertyFurniture = [] } = usePropertyFurniture(inspection?.propertyId ?? '');
  const finalizeRoom = useFinalizeRoom();
  const cancelRoomFinalize = useCancelRoomFinalize();
  const applyRoomElements = useApplyRoomElements();
  const freezeRoom = useFreezeRoom();
  const uploadElementPhoto = useUploadElementPhoto();

  const handleFinalize = async () => {
    try {
      const result = await finalizeRoom.mutateAsync({ inspectionId: inspectionId!, roomId: roomId! });
      // Open the review modal with AI candidates
      setReviewData(result);
    } catch (err) {
      toast({ title: 'Erreur', description: getErrorMessage(err), variant: 'destructive' });
    }
  };

  const handleApplyElements = async (
    actions: ApplyElementAction[],
    consolidationText: string,
    furnitureCandidates?: FurnitureCandidate[],
  ) => {
    try {
      await applyRoomElements.mutateAsync({
        inspectionId: inspectionId!,
        roomId: roomId!,
        payload: { elements: actions, consolidationText },
      });

      // Persist validated furniture candidates as assessments
      if (furnitureCandidates && furnitureCandidates.length > 0 && isFurnished) {
        const upsertPromises = furnitureCandidates.map((candidate) => {
          // Match candidate to a PropertyFurnitureItem by label (case-insensitive)
          const matchingItem = propertyFurniture.find(
            (item) =>
              (item.itemLabel || item.customLabel || '').toLowerCase() ===
              candidate.furnitureItemLabel.toLowerCase(),
          );
          if (!matchingItem) return null;
          return furnitureApi.upsertAssessment(
            inspectionId!,
            roomId!,
            matchingItem.id,
            {
              observedQuantity: candidate.observedQuantity,
              condition: candidate.condition as import('@shared/types/furniture.types').FurnitureCondition,
              comment: candidate.comment || undefined,
            },
          );
        });
        await Promise.allSettled(upsertPromises.filter(Boolean));
      }

      setReviewData(null);
      toast({
        title: 'Piece terminee',
        description: 'Les elements ont ete appliques et la synthese enregistree.',
        variant: 'success',
      });
    } catch (err) {
      toast({ title: 'Erreur', description: getErrorMessage(err), variant: 'destructive' });
    }
  };

  const handleCancelReview = async () => {
    setReviewData(null);
    try {
      await cancelRoomFinalize.mutateAsync({ inspectionId: inspectionId!, roomId: roomId! });
    } catch {
      // Best-effort reset — query invalidation will still refresh the UI
    }
    toast({
      title: 'Review annulee',
      description: 'Vous pouvez modifier la piece et relancer la finalisation.',
      variant: 'default',
    });
  };

  const handleFreeze = async () => {
    try {
      await freezeRoom.mutateAsync({ inspectionId: inspectionId!, roomId: roomId! });
      setConfirmModal(null);
      toast({ title: 'Piece figee', description: 'La piece a ete figee definitivement.', variant: 'success' });
    } catch (err) {
      setConfirmModal(null);
      toast({ title: 'Erreur', description: getErrorMessage(err), variant: 'destructive' });
    }
  };

  const handleViewPhoto = (photos: { id: string; url: string }[], index: number) => {
    setViewerState({ isOpen: true, photos, currentIndex: index });
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
  }

  if (error || !data) {
    return (
      <EmptyState
        title="Piece non trouvee"
        description="La piece demandee n'existe pas ou une erreur est survenue."
        action={{ label: 'Retour', onClick: () => navigate(`/inspections/${inspectionId}`) }}
      />
    );
  }

  const { name, status, consolidationText, enrichedConsolidationText, photos360, audioSegments } = data;
  const isOpen = status === 'OPEN';
  const isAiProcessing = status === 'AI_PROCESSING';
  const isReviewed = status === 'REVIEWED';
  const isFrozen = status === 'FROZEN';

  const photos = photos360.map((photo) => ({
    id: photo.id,
    url: photo.storageUrl,
    thumbnail: photo.thumbnailUrl ?? photo.storageUrl,
  }));

  const showConsolidation = (isReviewed || isFrozen) && (consolidationText || enrichedConsolidationText);

  const canModifyContent = isOpen;

  const totalElements = elementsByNature.reduce((acc, group) => acc + group.elements.length, 0);

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-start gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(`/inspections/${inspectionId}`)}
          className="mt-0.5 flex-shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">{name}</h1>
            <RoomStatusBadge status={status} />
          </div>
        </div>
        <div className="flex-shrink-0">
          {(isOpen || (isAiProcessing && !reviewData)) && (
            <Button onClick={handleFinalize} disabled={finalizeRoom.isPending} size="sm">
              {finalizeRoom.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyse IA...
                </>
              ) : (
                'Terminer la piece'
              )}
            </Button>
          )}
          {isReviewed && (
            <Button onClick={() => setConfirmModal('freeze')} disabled={freezeRoom.isPending} size="sm" variant="destructive">
              <Lock className="h-4 w-4 mr-2" />
              Figer la piece
            </Button>
          )}
          {isFrozen && (
            <Badge variant="secondary" className="px-3 py-1">Piece figee</Badge>
          )}
        </div>
      </div>

      {showConsolidation && (
        <ConsolidationTextSection
          status={status}
          consolidationText={consolidationText}
          enrichedConsolidationText={enrichedConsolidationText}
        />
      )}

      <div className="space-y-3">
        <h2 className="text-base font-semibold">
          Enregistrements audio
          {audioSegments.length > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">({audioSegments.length})</span>
          )}
        </h2>
        <AudioSegmentList segments={audioSegments} />
        <AudioRecorderInline inspectionId={inspectionId!} roomId={roomId!} roomName={name} disabled={!canModifyContent} />
      </div>

      {photos.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Image className="h-4 w-4" />
            Photos
            <span className="text-sm font-normal text-muted-foreground">({photos.length})</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <Photo360Thumbnail
                key={photo.id}
                thumbnailUrl={photo.thumbnail}
                onClick={() => handleViewPhoto(photos.map((p) => ({ id: p.id, url: p.url })), index)}
              />
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">
            Elements
            {totalElements > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">({totalElements})</span>
            )}
          </h2>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsCreateElementOpen(true)}
            disabled={!canModifyContent}
          >
            <Plus className="h-4 w-4 mr-1" />
            Ajouter un element
          </Button>
        </div>
        <ElementsList
          groups={elementsByNature}
          onUploadPhoto={canModifyContent ? (elementId, file) => {
            uploadElementPhoto.mutate({
              elementId,
              file,
              inspectionId: inspectionId!,
              roomId: roomId!,
            }, {
              onError: (err) => {
                toast({ title: 'Erreur upload photo', description: getErrorMessage(err), variant: 'destructive' });
              },
            });
          } : undefined}
          isUploadingPhoto={uploadElementPhoto.isPending}
        />
      </div>

      {isFurnished && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold border-t border-border pt-4">
            Mobilier
          </h2>
          <FurnitureItemsList
            inspectionId={inspectionId!}
            roomId={roomId!}
            readonly={!canModifyContent}
            expectedItems={(() => {
              const { roomType, roomIndex } = getRoomTypeAndIndex(name);
              return propertyFurniture.filter(
                (item) => item.roomType === roomType && item.roomIndex === roomIndex,
              );
            })()}
          />
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmModal === 'freeze'}
        onClose={() => setConfirmModal(null)}
        onConfirm={handleFreeze}
        title="Figer la piece ?"
        description="Cette action est irreversible. La piece sera figee definitivement et une synthese enrichie sera generee."
        confirmLabel="Figer la piece"
        confirmVariant="destructive"
        isLoading={freezeRoom.isPending}
      />

      {reviewData && (
        <ReviewElementsModal
          isOpen={true}
          onClose={handleCancelReview}
          candidates={reviewData.candidates}
          existingElements={reviewData.existingElements}
          consolidationText={reviewData.consolidationText}
          furnitureCandidates={reviewData.furnitureCandidates}
          onApply={handleApplyElements}
          isApplying={applyRoomElements.isPending}
        />
      )}

      <CreateElementDialog
        inspectionId={inspectionId!}
        roomId={roomId!}
        open={isCreateElementOpen}
        onOpenChange={setIsCreateElementOpen}
      />

      <Photo360Viewer
        imageUrl={viewerState.photos[viewerState.currentIndex]?.url ?? ''}
        isOpen={viewerState.isOpen}
        onClose={() => setViewerState((s) => ({ ...s, isOpen: false }))}
        allPhotos={viewerState.photos}
        currentIndex={viewerState.currentIndex}
        onNavigate={(index) => setViewerState((s) => ({ ...s, currentIndex: index }))}
      />
    </div>
  );
}
