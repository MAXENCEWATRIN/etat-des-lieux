# DDD Implementation Patterns

Patterns de référence pour l'implémentation DDD dans ce projet NestJS.

## Value Object
```typescript
export class PropertyAddress {
  private constructor(
    public readonly street: string,
    public readonly city: string,
    public readonly postalCode: string,
    public readonly country: string,
  ) {}

  static create(props: { street: string; city: string; postalCode: string; country: string }): PropertyAddress {
    if (!props.street?.trim()) throw new Error('Street is required');
    if (!props.postalCode?.match(/^\d{5}$/)) throw new Error('Invalid French postal code');
    return new PropertyAddress(props.street.trim(), props.city.trim(), props.postalCode, props.country || 'FR');
  }

  equals(other: PropertyAddress): boolean {
    return this.street === other.street && this.city === other.city
      && this.postalCode === other.postalCode && this.country === other.country;
  }
}
```

## Aggregate Root
```typescript
export class InventoryInspection {
  private readonly _events: DomainEvent[] = [];

  private constructor(
    public readonly id: string,
    public readonly propertyId: string,
    public readonly type: InspectionType,
    private _status: InspectionStatus,
    private readonly _rooms: Room[],
  ) {}

  get status(): InspectionStatus { return this._status; }
  get rooms(): ReadonlyArray<Room> { return [...this._rooms]; }
  get domainEvents(): ReadonlyArray<DomainEvent> { return [...this._events]; }

  complete(): void {
    if (this._status !== 'IN_PROGRESS') {
      throw new Error(`Cannot complete inspection in status ${this._status}`);
    }
    this._status = 'COMPLETED';
    this._events.push(new InspectionCompletedEvent(this.id));
  }

  clearEvents(): void { this._events.length = 0; }
}
```

## Command + Handler
```typescript
// Command (application/commands/)
export class ReviewAttentionPointCommand {
  constructor(
    public readonly pointId: string,
    public readonly inspectionId: string,
    public readonly input: Buffer | string,
    public readonly newStatus: PointStatus,
  ) {}
}

// Handler (application/handlers/)
@CommandHandler(ReviewAttentionPointCommand)
export class ReviewAttentionPointHandler implements ICommandHandler<ReviewAttentionPointCommand> {
  constructor(
    @Inject('IAttentionPointRepository') private readonly repo: IAttentionPointRepository,
    @Inject('ISpeechToTextService') private readonly sttService: ISpeechToTextService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: ReviewAttentionPointCommand): Promise<void> {
    const point = await this.repo.findById(command.pointId);
    if (!point) throw new NotFoundException();

    const transcription = await this.sttService.transcribe(command.input);
    point.addReview(command.inspectionId, transcription, command.newStatus);

    await this.repo.save(point);
    point.domainEvents.forEach(event => this.eventBus.publish(event));
    point.clearEvents();
  }
}
```

## Repository Interface (port)
```typescript
// domain/ ou application/ — JAMAIS dans infrastructure/
export interface IAttentionPointRepository {
  findById(id: string): Promise<AttentionPoint | null>;
  findByPropertyId(propertyId: string): Promise<AttentionPoint[]>;
  save(point: AttentionPoint): Promise<void>;
}
```
