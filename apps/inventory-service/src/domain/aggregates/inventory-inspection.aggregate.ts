import { AggregateRoot, ValidationException } from '@inventory-poc/ddd-building-blocks';
import { InspectionStatus, InspectionType } from '@inventory-poc/shared-kernel';
import { InspectionId, PropertyId, RoomId, Photo360Id } from '../identifiers';
import { Room } from '../entities';
import { Photo360Metadata, RoomStatus } from '../value-objects';
import {
  InspectionCreatedEvent,
  InspectionCompletedEvent,
  RoomAddedEvent,
  RoomFinalizedEvent,
  RoomFrozenEvent,
} from '../events';
import { InvalidInspectionStateException } from '../exceptions';

interface InventoryInspectionProps {
  propertyId: PropertyId;
  type: InspectionType;
  status: InspectionStatus;
  scheduledDate: Date | null;
  agentId: string | null;
  tenantId: string | null;
  tenantFirstName: string | null;
  tenantLastName: string | null;
  tenantEmail: string | null;
  pdfUrl: string | null;
  signedPdfUrl: string | null;
  globalSummary: string | null;
  rooms: Map<string, Room>;
  createdAt: Date;
  updatedAt: Date;
}

export class InventoryInspection extends AggregateRoot<InspectionId> {
  private readonly _propertyId: PropertyId;
  private readonly _type: InspectionType;
  private _status: InspectionStatus;
  private _scheduledDate: Date | null;
  private _agentId: string | null;
  private _tenantId: string | null;
  private _tenantFirstName: string | null;
  private _tenantLastName: string | null;
  private _tenantEmail: string | null;
  private _pdfUrl: string | null;
  private _signedPdfUrl: string | null;
  private _globalSummary: string | null;
  private readonly _rooms: Map<string, Room>;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: InspectionId, props: InventoryInspectionProps) {
    super(id);
    this._propertyId = props.propertyId;
    this._type = props.type;
    this._status = props.status;
    this._scheduledDate = props.scheduledDate;
    this._agentId = props.agentId;
    this._tenantId = props.tenantId;
    this._tenantFirstName = props.tenantFirstName;
    this._tenantLastName = props.tenantLastName;
    this._tenantEmail = props.tenantEmail;
    this._pdfUrl = props.pdfUrl;
    this._signedPdfUrl = props.signedPdfUrl;
    this._globalSummary = props.globalSummary;
    this._rooms = new Map(props.rooms);
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(
    propertyId: PropertyId,
    type: InspectionType,
    scheduledDate: Date | null = null,
  ): InventoryInspection {
    const now = new Date();
    const id = InspectionId.create();

    const inspection = new InventoryInspection(id, {
      propertyId,
      type,
      status: InspectionStatus.IN_PROGRESS,
      scheduledDate,
      agentId: null,
      tenantId: null,
      tenantFirstName: null,
      tenantLastName: null,
      tenantEmail: null,
      pdfUrl: null,
      signedPdfUrl: null,
      globalSummary: null,
      rooms: new Map(),
      createdAt: now,
      updatedAt: now,
    });

    inspection.addDomainEvent(
      new InspectionCreatedEvent(id, propertyId, type, scheduledDate),
    );

    return inspection;
  }

  static reconstitute(
    id: InspectionId,
    propertyId: PropertyId,
    type: InspectionType,
    status: InspectionStatus,
    scheduledDate: Date | null,
    agentId: string | null,
    tenantId: string | null,
    tenantFirstName: string | null,
    tenantLastName: string | null,
    pdfUrl: string | null,
    globalSummary: string | null,
    rooms: Map<string, Room>,
    createdAt: Date,
    updatedAt: Date,
    tenantEmail: string | null = null,
    signedPdfUrl: string | null = null,
  ): InventoryInspection {
    return new InventoryInspection(id, {
      propertyId,
      type,
      status,
      scheduledDate,
      agentId,
      tenantId,
      tenantFirstName,
      tenantLastName,
      tenantEmail,
      pdfUrl,
      signedPdfUrl,
      globalSummary,
      rooms,
      createdAt,
      updatedAt,
    });
  }

  get propertyId(): PropertyId {
    return this._propertyId;
  }

  get type(): InspectionType {
    return this._type;
  }

  get status(): InspectionStatus {
    return this._status;
  }

  get scheduledDate(): Date | null {
    return this._scheduledDate ? new Date(this._scheduledDate.getTime()) : null;
  }

  get agentId(): string | null {
    return this._agentId;
  }

  get tenantId(): string | null {
    return this._tenantId;
  }

  get tenantFirstName(): string | null {
    return this._tenantFirstName;
  }

  get tenantLastName(): string | null {
    return this._tenantLastName;
  }

  get tenantEmail(): string | null {
    return this._tenantEmail;
  }

  get pdfUrl(): string | null {
    return this._pdfUrl;
  }

  get signedPdfUrl(): string | null {
    return this._signedPdfUrl;
  }

  get globalSummary(): string | null {
    return this._globalSummary;
  }

  get rooms(): ReadonlyMap<string, Room> {
    return this._rooms;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  addRoom(name: string, orderIndex?: number): Room {
    this.ensureEditable();

    const existingRoom = Array.from(this._rooms.values()).find(
      (r) => r.name.toLowerCase() === name.toLowerCase(),
    );

    if (existingRoom) {
      throw new ValidationException(`Room '${name}' already exists`);
    }

    const roomOrderIndex = orderIndex ?? this._rooms.size;
    const room = Room.create(name, roomOrderIndex);

    this._rooms.set(room.id.value, room);
    this._updatedAt = new Date();

    this.addDomainEvent(new RoomAddedEvent(this.id, room.id, name));

    return room;
  }

  removeRoom(roomId: RoomId): boolean {
    this.ensureEditable();

    const deleted = this._rooms.delete(roomId.value);
    if (deleted) {
      this._updatedAt = new Date();
    }
    return deleted;
  }

  getRoom(roomId: RoomId): Room | undefined {
    return this._rooms.get(roomId.value);
  }


  getRoomStatus(roomId: RoomId): RoomStatus {
    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }
    return room.status;
  }

  finalizeRoom(roomId: RoomId): void {
    this.ensureEditable();

    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }

    if (room.status !== RoomStatus.OPEN && room.status !== RoomStatus.AI_PROCESSING) {
      throw new ValidationException(
        'Cannot finalize room: expected status OPEN or AI_PROCESSING, got ' + room.status,
      );
    }

    room.startAiProcessing();
    this._updatedAt = new Date();
  }

  completeRoomFinalization(roomId: RoomId, consolidationText: string): void {
    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }

    room.completeAiProcessing(consolidationText);
    this._updatedAt = new Date();

    this.addDomainEvent(new RoomFinalizedEvent(this.id, roomId, consolidationText));
  }

  resetRoomToOpen(roomId: RoomId): void {
    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }

    room.resetToOpen();
    this._updatedAt = new Date();
  }

  freezeRoom(roomId: RoomId, enrichedConsolidationText?: string): void {
    this.ensureEditable();

    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }

    if (room.status !== RoomStatus.REVIEWED) {
      throw new ValidationException(
        'Cannot freeze room: expected status REVIEWED, got ' + room.status,
      );
    }

    room.freeze(enrichedConsolidationText);
    this._updatedAt = new Date();

    this.addDomainEvent(new RoomFrozenEvent(this.id, roomId));
  }

  addPhoto360ToRoom(
    roomId: RoomId,
    photoId: Photo360Id,
    metadata: Photo360Metadata,
  ): void {
    this.ensureEditable();

    const room = this._rooms.get(roomId.value);
    if (!room) {
      throw new ValidationException('Room not found');
    }

    room.addPhoto360(photoId, metadata);
    this._updatedAt = new Date();
  }

  complete(): void {
    if (this._status !== InspectionStatus.IN_PROGRESS) {
      throw new InvalidInspectionStateException(this._status, 'complete inspection');
    }

    if (this._rooms.size === 0) {
      throw new ValidationException('Cannot complete inspection without rooms');
    }

    const nonFrozenRooms = Array.from(this._rooms.values()).filter(
      (room) => room.status !== RoomStatus.FROZEN,
    );

    if (nonFrozenRooms.length > 0) {
      const roomNames = nonFrozenRooms.map((r) => r.name + ' (' + r.status + ')').join(', ');
      throw new ValidationException(
        'Cannot complete inspection: the following rooms are not frozen: ' + roomNames,
      );
    }

    this._status = InspectionStatus.COMPLETED;
    this._updatedAt = new Date();

    this.addDomainEvent(
      new InspectionCompletedEvent(this.id, this._propertyId, this._updatedAt),
    );
  }

  setGlobalSummary(summary: string): void {
    if (!summary.trim()) return;
    this._globalSummary = summary;
    this._updatedAt = new Date();
  }

  sign(): void {
    if (this._status !== InspectionStatus.COMPLETED) {
      throw new InvalidInspectionStateException(this._status, 'sign inspection');
    }

    this._status = InspectionStatus.SIGNED;
    this._updatedAt = new Date();
  }

  setPdfUrl(url: string): void {
    if (this._status !== InspectionStatus.COMPLETED && this._status !== InspectionStatus.SIGNED) {
      throw new InvalidInspectionStateException(this._status, 'set PDF URL');
    }

    this._pdfUrl = url;
    this._updatedAt = new Date();
  }

  setSignedPdfUrl(url: string): void {
    if (this._status !== InspectionStatus.COMPLETED && this._status !== InspectionStatus.SIGNED) {
      throw new InvalidInspectionStateException(this._status, 'set signed PDF URL');
    }

    this._signedPdfUrl = url;
    this._updatedAt = new Date();
  }

  setTenantEmail(email: string): void {
    this._tenantEmail = email;
    this._updatedAt = new Date();
  }

  assignAgent(agentId: string): void {
    this._agentId = agentId;
    this._updatedAt = new Date();
  }

  assignTenant(tenantId: string): void {
    this._tenantId = tenantId;
    this._updatedAt = new Date();
  }

  reschedule(newDate: Date): void {
    this.ensureEditable();

    this._scheduledDate = newDate;
    this._updatedAt = new Date();
  }

  private ensureEditable(): void {
    if (this._status !== InspectionStatus.IN_PROGRESS) {
      throw new InvalidInspectionStateException(this._status, 'edit inspection');
    }
  }
}
