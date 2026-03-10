import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { SignatureRequestId } from '../identifiers';

export class SignatureCancelledEvent extends DomainEvent {
  public readonly eventName = 'SignatureCancelled';

  constructor(
    public readonly signatureRequestId: SignatureRequestId,
    public readonly reason?: string,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      signatureRequestId: this.signatureRequestId.value,
      reason: this.reason ?? null,
    };
  }
}
