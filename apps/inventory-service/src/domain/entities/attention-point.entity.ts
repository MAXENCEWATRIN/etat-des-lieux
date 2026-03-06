import { Entity, ValidationException, InvalidOperationException } from '@inventory-poc/ddd-building-blocks';
import { PointStatus, PointCategory } from '@inventory-poc/shared-kernel';
import { AttentionPointId, PropertyId, PointReviewId, Photo360Id } from '../identifiers';
import { VoiceNote } from '../value-objects';

interface PointReview {
  id: PointReviewId;
  inspectionId: string;
  voiceNote: VoiceNote;
  statusBefore: PointStatus;
  statusAfter: PointStatus;
  photos360Ids: Photo360Id[];
  createdAt: Date;
}

interface AttentionPointProps {
  propertyId: PropertyId;
  inspectionId: string | null;
  roomName: string;
  category: PointCategory;
  currentStatus: PointStatus;
  currentDescription: string;
  isClosed: boolean;
  reviews: PointReview[];
  createdAt: Date;
  updatedAt: Date;
}

export class AttentionPoint extends Entity<AttentionPointId> {
  private readonly _propertyId: PropertyId;
  private readonly _inspectionId: string | null;
  private readonly _roomName: string;
  private readonly _category: PointCategory;
  private _currentStatus: PointStatus;
  private _currentDescription: string;
  private _isClosed: boolean;
  private readonly _reviews: PointReview[];
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: AttentionPointId, props: AttentionPointProps) {
    super(id);
    this._propertyId = props.propertyId;
    this._inspectionId = props.inspectionId;
    this._roomName = props.roomName;
    this._category = props.category;
    this._currentStatus = props.currentStatus;
    this._currentDescription = props.currentDescription;
    this._isClosed = props.isClosed;
    this._reviews = [...props.reviews];
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(
    propertyId: PropertyId,
    roomName: string,
    category: PointCategory,
    description: string,
    inspectionId: string | null = null,
  ): AttentionPoint {
    AttentionPoint.validateRoomName(roomName);
    AttentionPoint.validateDescription(description);

    const now = new Date();
    return new AttentionPoint(AttentionPointId.create(), {
      propertyId,
      inspectionId,
      roomName: roomName.trim(),
      category,
      currentStatus: PointStatus.OPEN,
      currentDescription: description.trim(),
      isClosed: false,
      reviews: [],
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(
    id: AttentionPointId,
    propertyId: PropertyId,
    roomName: string,
    category: PointCategory,
    currentStatus: PointStatus,
    currentDescription: string,
    isClosed: boolean,
    reviews: PointReview[],
    createdAt: Date,
    updatedAt: Date,
    inspectionId: string | null = null,
  ): AttentionPoint {
    return new AttentionPoint(id, {
      propertyId,
      inspectionId,
      roomName,
      category,
      currentStatus,
      currentDescription,
      isClosed,
      reviews,
      createdAt,
      updatedAt,
    });
  }

  private static validateRoomName(roomName: string): void {
    if (!roomName || roomName.trim().length === 0) {
      throw new ValidationException('Room name is required');
    }
  }

  private static validateDescription(description: string): void {
    if (!description || description.trim().length === 0) {
      throw new ValidationException('Description is required');
    }
  }

  get propertyId(): PropertyId {
    return this._propertyId;
  }

  get inspectionId(): string | null {
    return this._inspectionId;
  }

  get roomName(): string {
    return this._roomName;
  }

  get category(): PointCategory {
    return this._category;
  }

  get currentStatus(): PointStatus {
    return this._currentStatus;
  }

  get currentDescription(): string {
    return this._currentDescription;
  }

  get isClosed(): boolean {
    return this._isClosed;
  }

  get reviews(): readonly PointReview[] {
    return [...this._reviews];
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  review(
    inspectionId: string,
    voiceNote: VoiceNote,
    newStatus: PointStatus,
    photos360Ids: Photo360Id[] = [],
  ): PointReview {
    if (this._isClosed) {
      throw new InvalidOperationException('Cannot review a closed attention point');
    }

    const review: PointReview = {
      id: PointReviewId.create(),
      inspectionId,
      voiceNote,
      statusBefore: this._currentStatus,
      statusAfter: newStatus,
      photos360Ids: [...photos360Ids],
      createdAt: new Date(),
    };

    this._reviews.push(review);
    this._currentStatus = newStatus;
    this._currentDescription = voiceNote.displayTranscription;
    this._updatedAt = new Date();

    if (newStatus === PointStatus.CLOSED) {
      this._isClosed = true;
    }

    return review;
  }

  close(): void {
    if (this._isClosed) {
      throw new InvalidOperationException('Attention point is already closed');
    }
    this._isClosed = true;
    this._currentStatus = PointStatus.CLOSED;
    this._updatedAt = new Date();
  }

  reopen(): void {
    if (!this._isClosed) {
      throw new InvalidOperationException('Attention point is not closed');
    }
    this._isClosed = false;
    this._currentStatus = PointStatus.OPEN;
    this._updatedAt = new Date();
  }
}

export type { PointReview };
