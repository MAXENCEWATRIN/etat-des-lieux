import { Injectable, Inject, Logger } from '@nestjs/common';
import {
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../../domain/repositories';
import { RoomDescriptionId, InspectionId } from '../../../../domain/identifiers';
import { RoomDescription } from '../../../../domain/entities';

export interface UpdateRoomDescriptionResult {
  success: boolean;
}

export interface CreateRoomDescriptionResult {
  roomDescriptionId: string;
  roomName: string;
  description: string;
}

@Injectable()
export class RoomDescriptionToolExecutor {
  private readonly logger = new Logger(RoomDescriptionToolExecutor.name);

  constructor(
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
  ) {}

  async updateRoomDescription(
    id: string,
    _improvedTranscription: string,
  ): Promise<UpdateRoomDescriptionResult> {
    const descriptionId = RoomDescriptionId.fromString(id);
    const roomDescription = await this.roomDescriptionRepository.findById(descriptionId);

    if (!roomDescription) {
      this.logger.warn(`RoomDescription not found for update: ${id}`);
      return { success: false };
    }

    // RoomDescription is now immutable for transcription content.
    // updateImprovedTranscription is no longer available.
    // The improved text is now managed at the Room aggregate level.
    this.logger.debug(`RoomDescription update skipped (immutable): ${id}`);

    return { success: true };
  }

  async createRoomDescription(
    inspectionId: string,
    roomName: string,
    description: string,
  ): Promise<CreateRoomDescriptionResult | { error: string }> {
    const inspId = InspectionId.fromString(inspectionId);
    const inspection = await this.inspectionRepository.findById(inspId);

    if (!inspection) {
      return { error: `Inspection not found: ${inspectionId}` };
    }

    // Find room by name (case-insensitive)
    const room = Array.from(inspection.rooms.values()).find(
      (r) => r.name.toLowerCase() === roomName.toLowerCase(),
    );

    if (!room) {
      return {
        error: `Room '${roomName}' not found in inspection. Create it first with create_room.`,
      };
    }

    const roomDescription = RoomDescription.create(
      inspId,
      room.id,
      room.name,
      description, // rawTranscription = agent-formatted text
      0, // orderIndex: default for agent-created descriptions
      null, // no audio duration for agent-created descriptions
    );

    await this.roomDescriptionRepository.save(roomDescription);

    this.logger.debug(
      `RoomDescription created: ${roomDescription.id.value} for room "${room.name}"`,
    );

    return {
      roomDescriptionId: roomDescription.id.value,
      roomName: room.name,
      description,
    };
  }
}
