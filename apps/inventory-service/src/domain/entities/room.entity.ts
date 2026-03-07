import { Entity, ValidationException, InvalidOperationException } from '@inventory-poc/ddd-building-blocks';
import { RoomId, Photo360Id } from '../identifiers';
import { Photo360Metadata, RoomStatus } from '../value-objects';

interface RoomProps {
  name: string;
  orderIndex: number;
  status: RoomStatus;
  consolidationText: string | null;
  enrichedConsolidationText: string | null;
  photos360: Map<string, Photo360Metadata>;
  createdAt: Date;
}

export class Room extends Entity<RoomId> {
  private _name: string;
  private _orderIndex: number;
  private _status: RoomStatus;
  private _consolidationText: string | null;
  private _enrichedConsolidationText: string | null;
  private readonly _photos360: Map<string, Photo360Metadata>;
  private readonly _createdAt: Date;

  private constructor(id: RoomId, props: RoomProps) {
    super(id);
    this._name = props.name;
    this._orderIndex = props.orderIndex;
    this._status = props.status;
    this._consolidationText = props.consolidationText;
    this._enrichedConsolidationText = props.enrichedConsolidationText;
    this._photos360 = new Map(props.photos360);
    this._createdAt = props.createdAt;
  }

  static create(name: string, orderIndex: number = 0): Room {
    Room.validateName(name);
    Room.validateOrderIndex(orderIndex);

    return new Room(RoomId.create(), {
      name: name.trim(),
      orderIndex,
      status: RoomStatus.OPEN,
      consolidationText: null,
      enrichedConsolidationText: null,
      photos360: new Map(),
      createdAt: new Date(),
    });
  }

  static reconstitute(
    id: RoomId,
    name: string,
    orderIndex: number,
    photos360: Map<string, Photo360Metadata>,
    createdAt: Date,
    status: RoomStatus = RoomStatus.OPEN,
    consolidationText: string | null = null,
    enrichedConsolidationText: string | null = null,
  ): Room {
    return new Room(id, {
      name,
      orderIndex,
      status,
      consolidationText,
      enrichedConsolidationText,
      photos360,
      createdAt,
    });
  }

  private static validateName(name: string): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationException('Room name is required');
    }
    if (name.trim().length > 100) {
      throw new ValidationException('Room name cannot exceed 100 characters');
    }
  }

  private static validateOrderIndex(orderIndex: number): void {
    if (orderIndex < 0) {
      throw new ValidationException('Order index must be positive');
    }
  }

  get name(): string {
    return this._name;
  }

  get orderIndex(): number {
    return this._orderIndex;
  }

  get status(): RoomStatus {
    return this._status;
  }

  get consolidationText(): string | null {
    return this._consolidationText;
  }

  get enrichedConsolidationText(): string | null {
    return this._enrichedConsolidationText;
  }

  get photos360(): ReadonlyMap<string, Photo360Metadata> {
    return this._photos360;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  startAiProcessing(): void {
    if (this._status === RoomStatus.AI_PROCESSING) return;
    if (this._status !== RoomStatus.OPEN) {
      throw new InvalidOperationException(
        `Cannot start AI processing: room is in '${this._status}' status, expected '${RoomStatus.OPEN}'`,
      );
    }
    this._status = RoomStatus.AI_PROCESSING;
  }

  completeAiProcessing(consolidationText: string): void {
    if (this._status !== RoomStatus.AI_PROCESSING) {
      throw new InvalidOperationException(
        `Cannot complete AI processing: room is in '${this._status}' status, expected '${RoomStatus.AI_PROCESSING}'`,
      );
    }
    if (!consolidationText || consolidationText.trim().length === 0) {
      throw new ValidationException('Consolidation text is required to complete AI processing');
    }
    this._consolidationText = consolidationText.trim();
    this._status = RoomStatus.REVIEWED;
  }

  freeze(enrichedConsolidationText?: string): void {
    if (this._status !== RoomStatus.REVIEWED) {
      throw new InvalidOperationException(
        `Cannot freeze room: room is in '${this._status}' status, expected '${RoomStatus.REVIEWED}'`,
      );
    }
    if (enrichedConsolidationText !== undefined) {
      this._enrichedConsolidationText = enrichedConsolidationText.trim() || null;
    }
    this._status = RoomStatus.FROZEN;
  }

  resetToOpen(): void {
    if (this._status !== RoomStatus.AI_PROCESSING) {
      throw new InvalidOperationException(
        `Cannot reset room to open: room is in '${this._status}' status, expected '${RoomStatus.AI_PROCESSING}'`,
      );
    }
    this._status = RoomStatus.OPEN;
  }

  addPhoto360(photoId: Photo360Id, metadata: Photo360Metadata): void {
    this._photos360.set(photoId.value, metadata);
  }

  removePhoto360(photoId: Photo360Id): boolean {
    return this._photos360.delete(photoId.value);
  }

  rename(newName: string): void {
    Room.validateName(newName);
    this._name = newName.trim();
  }

  reorder(newOrderIndex: number): void {
    Room.validateOrderIndex(newOrderIndex);
    this._orderIndex = newOrderIndex;
  }
}
