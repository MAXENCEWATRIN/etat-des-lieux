import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionType } from '@inventory-poc/shared-kernel';
import { InspectionId, PropertyId } from '../identifiers';

export class InspectionCreatedEvent extends DomainEvent {
  public readonly eventName = 'InspectionCreated';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly propertyId: PropertyId,
    public readonly type: InspectionType,
    public readonly scheduledDate: Date | null,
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
      type: this.type,
      scheduledDate: this.scheduledDate?.toISOString() ?? null,
    };
  }
}
