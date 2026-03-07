import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FreezeRoomCommand } from './freeze-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface FreezeRoomResult {
  enrichedConsolidationText: string;
}

@CommandHandler(FreezeRoomCommand)
export class FreezeRoomHandler
  implements ICommandHandler<FreezeRoomCommand, FreezeRoomResult>
{
  private readonly logger = new Logger(FreezeRoomHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
  ) {}

  async execute(command: FreezeRoomCommand): Promise<FreezeRoomResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${command.roomId} not found in inspection ${command.inspectionId}`,
      );
    }

    if (room.status !== RoomStatus.REVIEWED) {
      throw new ValidationException(
        `Cannot freeze room: expected status REVIEWED, got ${room.status}`,
      );
    }

    const consolidationText = room.consolidationText;
    if (!consolidationText) {
      throw new ValidationException(
        `Cannot freeze room ${command.roomId}: no consolidation text available`,
      );
    }

    inspection.freezeRoom(roomId, consolidationText);
    await this.inspectionRepository.save(inspection);

    this.logger.log(`Room ${command.roomId} frozen successfully`);

    return { enrichedConsolidationText: consolidationText };
  }
}
