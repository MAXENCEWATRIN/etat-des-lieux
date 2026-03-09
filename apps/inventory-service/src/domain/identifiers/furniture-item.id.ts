import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class FurnitureItemId extends UUIDIdentifier {
  static create(): FurnitureItemId {
    return new FurnitureItemId();
  }

  static fromString(value: string): FurnitureItemId {
    return new FurnitureItemId(value);
  }
}
