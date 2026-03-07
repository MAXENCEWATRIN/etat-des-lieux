import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CancelRoomFinalizeCommand } from './cancel-room-finalize.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

@CommandHandler(CancelRoomFinalizeCommand)
export class CancelRoomFinalizeHandler
  implements ICommandHandler<CancelRoomFinalizeCommand, void>
{
  private readonly logger = new Logger(CancelRoomFinalizeHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
  ) {}

  async execute(command: CancelRoomFinalizeCommand): Promise<void> {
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

    if (room.status !== RoomStatus.AI_PROCESSING) {
      // Already reset or moved forward — idempotent, nothing to do
      return;
    }

    inspection.resetRoomToOpen(roomId);
    await this.inspectionRepository.save(inspection);

    this.logger.log(
      `Room ${command.roomId} reset from AI_PROCESSING to OPEN (user cancelled review)`,
    );
  }
}
