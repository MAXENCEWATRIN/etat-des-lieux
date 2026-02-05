import { AttentionPointStatusBadge } from './AttentionPointStatusBadge';
import { Photo360Thumbnail } from '@features/photos';
import type { PointReview, Photo } from '@shared/types/attention-point.types';
import { ArrowRight, Camera } from 'lucide-react';

interface ReviewHistoryItemProps {
  review: PointReview;
  onViewPhoto?: (photos: Photo[], index: number) => void;
}

export function ReviewHistoryItem({ review, onViewPhoto }: ReviewHistoryItemProps) {
  const formattedDate = new Date(review.createdAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const photos = review.photos ?? [];

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{formattedDate}</span>
        <div className="flex items-center gap-2">
          <AttentionPointStatusBadge status={review.statusBefore} />
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <AttentionPointStatusBadge status={review.statusAfter} />
        </div>
      </div>

      {review.transcription && (
        <p className="text-sm">{review.transcription}</p>
      )}

      {photos.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Camera className="h-3 w-3" />
            <span>{photos.length} photo{photos.length !== 1 ? 's' : ''} du point d'attention</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {photos.map((photo, index) => (
              <Photo360Thumbnail
                key={photo.id}
                thumbnailUrl={photo.thumbnailUrl ?? photo.storageUrl}
                onClick={() => onViewPhoto?.(photos, index)}
                size="sm"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
