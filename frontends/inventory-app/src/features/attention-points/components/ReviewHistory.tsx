import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@shared/components/ui';
import { ReviewHistoryItem } from './ReviewHistoryItem';
import type { PointReview, Photo } from '@shared/types/attention-point.types';
import { History } from 'lucide-react';

interface ReviewHistoryProps {
  reviews: PointReview[];
  onViewPhoto?: (photos: Photo[], index: number) => void;
}

export function ReviewHistory({ reviews, onViewPhoto }: ReviewHistoryProps) {
  if (!reviews.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <History className="h-4 w-4" />
            Historique des revisions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Aucune revision pour ce point d'attention.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Accordion type="single" collapsible className="w-full">
      <AccordionItem value="history" className="border rounded-lg">
        <AccordionTrigger className="px-4">
          <span className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Historique des revisions ({reviews.length})
          </span>
        </AccordionTrigger>
        <AccordionContent className="px-4">
          <div className="space-y-3 pt-2">
            {reviews
              .slice()
              .sort(
                (a, b) =>
                  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              )
              .map((review) => (
                <ReviewHistoryItem
                  key={review.id}
                  review={review}
                  onViewPhoto={onViewPhoto}
                />
              ))}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
