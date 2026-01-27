import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionId, PropertyId } from '../identifiers';

export class InspectionCompletedEvent extends DomainEvent {
  public readonly eventName = 'InspectionCompleted';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly propertyId: PropertyId,
    public readonly completedAt: Date,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      inspectionId: this.inspectionId.value,
      propertyId: this.propertyId.value,
      completedAt: this.completedAt.toISOString(),
    };
  }
}
