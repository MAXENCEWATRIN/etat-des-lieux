import { v4 as uuidv4 } from 'uuid';

export abstract class DomainEvent {
  public readonly eventId: string;
  public readonly occurredOn: Date;
  public abstract readonly eventName: string;

  protected constructor() {
    this.eventId = uuidv4();
    this.occurredOn = new Date();
    Object.freeze(this.occurredOn);
  }

  abstract toPrimitives(): Record<string, unknown>;
}
