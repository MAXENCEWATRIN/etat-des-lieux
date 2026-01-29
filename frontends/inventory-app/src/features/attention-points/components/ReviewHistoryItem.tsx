import { AttentionPointStatusBadge } from './AttentionPointStatusBadge';
import type { PointReview } from '@shared/types/attention-point.types';
import { ArrowRight } from 'lucide-react';

interface ReviewHistoryItemProps {
  review: PointReview;
}

export function ReviewHistoryItem({ review }: ReviewHistoryItemProps) {
  const formattedDate = new Date(review.createdAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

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

      {review.photos360Ids.length > 0 && (
        <p className="text-xs text-muted-foreground">
          {review.photos360Ids.length} photo{review.photos360Ids.length !== 1 ? 's' : ''} associee{review.photos360Ids.length !== 1 ? 's' : ''}
        </p>
      )}
    </div>
  );
}
