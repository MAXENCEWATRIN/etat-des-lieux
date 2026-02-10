import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button, Card, CardContent, CardHeader, CardTitle } from '@shared/components/ui';
import { toast } from '@shared/components/ui/Toast';
import { AttentionPointStatusBadge, ReviewForm, ReviewHistory } from '@features/attention-points';
import { PhotoGallery, Photo360Viewer } from '@features/photos';
import { useAttentionPoint, useReviewAttentionPoint, useReviewAttentionPointWithAudio } from '@features/attention-points';
import { useProperty } from '@features/properties';
import { useInspections } from '@features/inspections/hooks/useInspections';
import { useConfigStore } from '@core/stores/config.store';
import { LoadingSpinner } from '@shared/components/feedback/LoadingSpinner';
import { EmptyState } from '@shared/components/feedback/EmptyState';
import { getErrorMessage } from '@core/api/client';
import { useMemo, useState } from 'react';
import { InspectionStatus, type PointStatus } from '@shared/types/enums';

export function AttentionPointReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const speechToTextMode = useConfigStore((state) => state.speechToTextMode);

  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    photos: { id: string; url: string }[];
    currentIndex: number;
  }>({ isOpen: false, photos: [], currentIndex: 0 });

  const { data: attentionPoint, isLoading, error } = useAttentionPoint(id!);
  const { data: property } = useProperty(attentionPoint?.propertyId ?? '');
  const { data: inspections } = useInspections(attentionPoint?.propertyId ?? '');
  const reviewMutation = useReviewAttentionPoint();
  const reviewWithAudioMutation = useReviewAttentionPointWithAudio();

  // Find latest IN_PROGRESS inspection for this property, fallback to most recent
  const activeInspectionId = useMemo(() => {
    if (!inspections?.length) return '';
    const inProgress = inspections.find((i) => i.status === InspectionStatus.IN_PROGRESS);
    if (inProgress) return inProgress.id;
    // Fallback: use the most recent inspection
    return inspections[0].id;
  }, [inspections]);

  const handleTextReview = async (data: {
    inspectionId: string;
    newStatus: PointStatus;
    textInput: string;
    photos360Ids?: string[];
  }) => {
    try {
      await reviewMutation.mutateAsync({
        id: id!,
        data: {
          inspectionId: data.inspectionId,
          newStatus: data.newStatus,
          textInput: data.textInput,
          photos360Ids: data.photos360Ids,
        },
      });
      toast({
        title: 'Revision enregistree',
        description: 'Le point d\'attention a ete mis a jour.',
        variant: 'success',
      });
      navigate('/attention-points');
    } catch (error) {
      toast({
        title: 'Erreur de revision',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleAudioReview = async (data: {
    inspectionId: string;
    newStatus: PointStatus;
    audioFile: File;
    photos360Ids?: string[];
  }) => {
    try {
      await reviewWithAudioMutation.mutateAsync({
        id: id!,
        data: {
          inspectionId: data.inspectionId,
          newStatus: data.newStatus,
          audioFile: data.audioFile,
          photos360Ids: data.photos360Ids,
        },
      });
      toast({
        title: 'Revision enregistree',
        description: 'Le point d\'attention a ete mis a jour.',
        variant: 'success',
      });
      navigate('/attention-points');
    } catch (error) {
      toast({
        title: 'Erreur de revision',
        description: getErrorMessage(error),
        variant: 'destructive',
      });
    }
  };

  const handleViewPhoto = (photos: { id: string; url: string }[], index: number) => {
    setViewerState({ isOpen: true, photos, currentIndex: index });
  };

  const handleViewReviewPhoto = (
    photos: { id: string; storageUrl: string; thumbnailUrl: string | null }[],
    index: number
  ) => {
    const mappedPhotos = photos.map((p) => ({ id: p.id, url: p.storageUrl }));
    setViewerState({ isOpen: true, photos: mappedPhotos, currentIndex: index });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !attentionPoint) {
    return (
      <EmptyState
        title="Point d'attention non trouve"
        description="Le point d'attention demande n'existe pas ou a ete supprime."
        action={{
          label: 'Retour a la liste',
          onClick: () => navigate('/attention-points'),
        }}
      />
    );
  }

  if (attentionPoint.isClosed) {
    return (
      <EmptyState
        title="Point d'attention ferme"
        description="Ce point d'attention est deja ferme et ne peut plus etre revise."
        action={{
          label: 'Retour a la liste',
          onClick: () => navigate('/attention-points'),
        }}
      />
    );
  }

  // Collect all photos from reviews (now with proper URLs)
  const allPhotos = attentionPoint.reviews?.flatMap((review) =>
    (review.photos ?? []).map((photo) => ({
      id: photo.id,
      url: photo.storageUrl,
      thumbnail: photo.thumbnailUrl ?? photo.storageUrl,
    }))
  ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/attention-points">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-orange-500" />
            <h1 className="text-2xl font-bold tracking-tight">
              Revision du point d'attention
            </h1>
            <AttentionPointStatusBadge status={attentionPoint.currentStatus} />
          </div>
          {property && (
            <p className="text-muted-foreground">
              {property.address.street}, {property.address.city}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Informations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Piece</label>
                <p className="font-medium">{attentionPoint.roomName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Categorie</label>
                <p className="font-medium capitalize">{attentionPoint.category.toLowerCase()}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description actuelle</label>
                <p className="text-sm">{attentionPoint.currentDescription}</p>
              </div>
            </CardContent>
          </Card>

          {allPhotos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Photos du point d'attention</CardTitle>
              </CardHeader>
              <CardContent>
                <PhotoGallery
                  photos={allPhotos}
                  onViewPhoto={(index) => handleViewPhoto(allPhotos, index)}
                />
              </CardContent>
            </Card>
          )}

          <ReviewHistory
            reviews={attentionPoint.reviews ?? []}
            onViewPhoto={handleViewReviewPhoto}
          />
        </div>

        <div>
          <ReviewForm
            inspectionId={activeInspectionId}
            mode={speechToTextMode}
            currentStatus={attentionPoint.currentStatus}
            onTextSubmit={handleTextReview}
            onAudioSubmit={handleAudioReview}
            isLoading={reviewMutation.isPending || reviewWithAudioMutation.isPending}
          />
        </div>
      </div>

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
