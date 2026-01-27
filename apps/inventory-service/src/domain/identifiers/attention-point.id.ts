import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class AttentionPointId extends UUIDIdentifier {
  static create(): AttentionPointId {
    return new AttentionPointId();
  }

  static fromString(value: string): AttentionPointId {
    return new AttentionPointId(value);
  }
}
