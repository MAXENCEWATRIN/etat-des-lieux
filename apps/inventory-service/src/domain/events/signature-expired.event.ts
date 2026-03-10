import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { SignatureRequestId } from '../identifiers';

export class SignatureExpiredEvent extends DomainEvent {
  public readonly eventName = 'SignatureExpired';

  constructor(public readonly signatureRequestId: SignatureRequestId) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      signatureRequestId: this.signatureRequestId.value,
    };
  }
}
