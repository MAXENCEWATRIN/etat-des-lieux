import { DomainEvent } from '@inventory-poc/ddd-building-blocks';
import { InspectionId, RoomId } from '../identifiers';

export class RoomFinalizedEvent extends DomainEvent {
  public readonly eventName = 'RoomFinalized';

  constructor(
    public readonly inspectionId: InspectionId,
    public readonly roomId: RoomId,
    public readonly consolidationText: string,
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
      consolidationText: this.consolidationText,
    };
  }
}
