import { Entity } from '@inventory-poc/ddd-building-blocks';
import { RoomDescriptionId, InspectionId, RoomId } from '../identifiers';

interface RoomDescriptionProps {
  inspectionId: InspectionId;
  roomId: RoomId;
  roomName: string;
  rawTranscription: string;
  improvedTranscription: string | null;
  audioDurationSeconds: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RoomDescription extends Entity<RoomDescriptionId> {
  private readonly _inspectionId: InspectionId;
  private readonly _roomId: RoomId;
  private readonly _roomName: string;
  private readonly _rawTranscription: string;
  private _improvedTranscription: string | null;
  private readonly _audioDurationSeconds: number | null;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: RoomDescriptionId, props: RoomDescriptionProps) {
    super(id);
    this._inspectionId = props.inspectionId;
    this._roomId = props.roomId;
    this._roomName = props.roomName;
    this._rawTranscription = props.rawTranscription;
    this._improvedTranscription = props.improvedTranscription;
    this._audioDurationSeconds = props.audioDurationSeconds;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(
    inspectionId: InspectionId,
    roomId: RoomId,
    roomName: string,
    rawTranscription: string,
    improvedTranscription: string | null,
    audioDurationSeconds: number | null,
  ): RoomDescription {
    const now = new Date();
    return new RoomDescription(RoomDescriptionId.create(), {
      inspectionId,
      roomId,
      roomName,
      rawTranscription,
      improvedTranscription,
      audioDurationSeconds,
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(
    id: RoomDescriptionId,
    inspectionId: InspectionId,
    roomId: RoomId,
    roomName: string,
    rawTranscription: string,
    improvedTranscription: string | null,
    audioDurationSeconds: number | null,
    createdAt: Date,
    updatedAt: Date,
  ): RoomDescription {
    return new RoomDescription(id, {
      inspectionId,
      roomId,
      roomName,
      rawTranscription,
      improvedTranscription,
      audioDurationSeconds,
      createdAt,
      updatedAt,
    });
  }

  updateImprovedTranscription(text: string): void {
    this._improvedTranscription = text;
    this._updatedAt = new Date();
  }

  clearImprovedTranscription(): void {
    this._improvedTranscription = null;
    this._updatedAt = new Date();
  }

  get inspectionId(): InspectionId {
    return this._inspectionId;
  }

  get roomId(): RoomId {
    return this._roomId;
  }

  get roomName(): string {
    return this._roomName;
  }

  get rawTranscription(): string {
    return this._rawTranscription;
  }

  get improvedTranscription(): string | null {
    return this._improvedTranscription;
  }

  get audioDurationSeconds(): number | null {
    return this._audioDurationSeconds;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }
}
