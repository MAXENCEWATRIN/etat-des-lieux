import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class RoomId extends UUIDIdentifier {
  static create(): RoomId {
    return new RoomId();
  }

  static fromString(value: string): RoomId {
    return new RoomId(value);
  }
}
