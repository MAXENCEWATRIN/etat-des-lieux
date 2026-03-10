import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class SignatureRequestId extends UUIDIdentifier {
  static create(): SignatureRequestId {
    return new SignatureRequestId();
  }

  static fromString(value: string): SignatureRequestId {
    return new SignatureRequestId(value);
  }
}
