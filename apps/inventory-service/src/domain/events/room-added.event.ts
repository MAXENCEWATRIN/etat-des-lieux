import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionId, RoomId } from '../identifiers';

export class RoomAddedEvent extends DomainEvent {
  public readonly eventName = 'RoomAdded';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly roomId: RoomId,
    public readonly roomName: string,
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      occurredOn: this.occurredOn.toISOString(),
      inspectionId: this.inspectionId.value,
      roomId: this.roomId.value,
      roomName: this.roomName,
    };
  }
}
