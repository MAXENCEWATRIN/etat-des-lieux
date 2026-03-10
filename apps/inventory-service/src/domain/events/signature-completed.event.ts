import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionId, SignatureRequestId } from '../identifiers';

export class SignatureCompletedEvent extends DomainEvent {
  public readonly eventName = 'SignatureCompleted';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly signatureRequestId: SignatureRequestId,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      inspectionId: this.inspectionId.value,
      signatureRequestId: this.signatureRequestId.value,
    };
  }
}
