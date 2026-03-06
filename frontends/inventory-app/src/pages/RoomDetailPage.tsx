import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock, Image } from 'lucide-react';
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
  useFreezeRoom,
} from '@features/room-detail/hooks';
import {
  RoomStatusBadge,
  ConfirmationModal,
  ConsolidationTextSection,
  AudioSegmentList,
  AudioRecorderInline,
  CurrentAttentionPointsList,
  HistoricalPointsSection,
} from '@features/room-detail/components';

export function RoomDetailPage() {
  const { inspectionId, roomId } = useParams<{ inspectionId: string; roomId: string }>();
  const navigate = useNavigate();

  const [confirmModal, setConfirmModal] = useState<'finalize' | 'freeze' | null>(null);
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    photos: { id: string; url: string }[];
    currentIndex: number;
  }>({ isOpen: false, photos: [], currentIndex: 0 });

  const { data, isLoading, error } = useRoomDetail(inspectionId!, roomId!);
  const finalizeRoom = useFinalizeRoom();
  const freezeRoom = useFreezeRoom();

  const handleFinalize = async () => {
    try {
      await finalizeRoom.mutateAsync({ inspectionId: inspectionId!, roomId: roomId! });
      setConfirmModal(null);
      toast({ title: 'Piece terminee', description: 'La synthese IA a ete generee.', variant: 'success' });
    } catch (err) {
      setConfirmModal(null);
      toast({ title: 'Erreur', description: getErrorMessage(err), variant: 'destructive' });
    }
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

  const { name, status, consolidationText, enrichedConsolidationText, photos360, audioSegments, currentAttentionPoints, historicalAttentionPoints } = data;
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
          {isOpen && (
            <Button onClick={() => setConfirmModal('finalize')} disabled={finalizeRoom.isPending} size="sm">
              Terminer la piece
            </Button>
          )}
          {isAiProcessing && (
            <Button disabled size="sm" variant="outline">
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Traitement IA...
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
        {isOpen && <AudioRecorderInline inspectionId={inspectionId!} roomId={roomId!} roomName={name} />}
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

      {(isReviewed || isFrozen) && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">
            Points d'attention
            <span className="ml-2 text-sm font-normal text-muted-foreground">({currentAttentionPoints.length})</span>
          </h2>
          <CurrentAttentionPointsList points={currentAttentionPoints} />
        </div>
      )}

      {historicalAttentionPoints.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold">Historique</h2>
          <HistoricalPointsSection historicalPoints={historicalAttentionPoints} />
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmModal === 'finalize'}
        onClose={() => setConfirmModal(null)}
        onConfirm={handleFinalize}
        title="Terminer la piece ?"
        description="Cette action est irreversible. L'IA va generer une synthese a partir des enregistrements audio."
        confirmLabel="Terminer la piece"
        isLoading={finalizeRoom.isPending}
      />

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
