import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class RoomDescriptionId extends UUIDIdentifier {
  static create(): RoomDescriptionId {
    return new RoomDescriptionId();
  }

  static fromString(value: string): RoomDescriptionId {
    return new RoomDescriptionId(value);
  }
}
