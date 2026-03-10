import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionId, SignatureRequestId } from '../identifiers';

export class TenantSignedEvent extends DomainEvent {
  public readonly eventName = 'TenantSigned';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly signatureRequestId: SignatureRequestId,
    public readonly signerEmail: string,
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
      signerEmail: this.signerEmail,
    };
  }
}
