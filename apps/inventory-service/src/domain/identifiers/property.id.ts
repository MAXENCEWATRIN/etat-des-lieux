import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class PropertyId extends UUIDIdentifier {
  static create(): PropertyId {
    return new PropertyId();
  }

  static fromString(value: string): PropertyId {
    return new PropertyId(value);
  }
}
