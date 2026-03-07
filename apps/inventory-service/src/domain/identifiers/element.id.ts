import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class ElementId extends UUIDIdentifier {
  static create(): ElementId {
    return new ElementId();
  }

  static fromString(value: string): ElementId {
    return new ElementId(value);
  }
}
