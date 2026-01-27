import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { PointStatus } from '@inventory-poc/shared-kernel';
import { InspectionId, AttentionPointId, PointReviewId } from '../identifiers';

export class PointReviewedEvent extends DomainEvent {
  public readonly eventName = 'PointReviewed';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly pointId: AttentionPointId,
    public readonly reviewId: PointReviewId,
    public readonly statusBefore: PointStatus,
    public readonly statusAfter: PointStatus,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      inspectionId: this.inspectionId.value,
      pointId: this.pointId.value,
      reviewId: this.reviewId.value,
      statusBefore: this.statusBefore,
      statusAfter: this.statusAfter,
    };
  }
}
