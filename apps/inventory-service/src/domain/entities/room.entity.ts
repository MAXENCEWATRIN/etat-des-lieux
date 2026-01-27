import { Entity, ValidationException } from '@inventory-poc/ddd-building-blocks';
import { RoomId, Photo360Id } from '../identifiers';
import { Photo360Metadata } from '../value-objects';

interface RoomProps {
  name: string;
  orderIndex: number;
  photos360: Map<string, Photo360Metadata>;
  createdAt: Date;
}

export class Room extends Entity<RoomId> {
  private _name: string;
  private _orderIndex: number;
  private readonly _photos360: Map<string, Photo360Metadata>;
  private readonly _createdAt: Date;

  private constructor(id: RoomId, props: RoomProps) {
    super(id);
    this._name = props.name;
    this._orderIndex = props.orderIndex;
    this._photos360 = new Map(props.photos360);
    this._createdAt = props.createdAt;
  }

  static create(name: string, orderIndex: number = 0): Room {
    Room.validateName(name);
    Room.validateOrderIndex(orderIndex);

    return new Room(RoomId.create(), {
      name: name.trim(),
      orderIndex,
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
  ): Room {
    return new Room(id, {
      name,
      orderIndex,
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

  get photos360(): ReadonlyMap<string, Photo360Metadata> {
    return this._photos360;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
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
