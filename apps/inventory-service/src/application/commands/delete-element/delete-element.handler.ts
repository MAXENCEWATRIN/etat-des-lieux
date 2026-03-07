import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { DeleteElementCommand } from './delete-element.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId, ElementId } from '../../../domain/identifiers';
import { ElementNotFoundException, InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';
import { InspectionStatus } from '@inventory-poc/shared-kernel';

@CommandHandler(DeleteElementCommand)
export class DeleteElementHandler implements ICommandHandler<DeleteElementCommand, void>
{
  private readonly logger = new Logger(DeleteElementHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
  ) {}

  async execute(command: DeleteElementCommand): Promise<void> {
    const elementId = ElementId.fromString(command.elementId);

    // Load element
    const element = await this.elementRepository.findById(elementId);
    if (!element) {
      throw new ElementNotFoundException(command.elementId);
    }

    // Validate inspection is in progress
    const inspectionId = InspectionId.fromString(element.inspectionId);
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(element.inspectionId);
    }

    if (inspection.status !== InspectionStatus.IN_PROGRESS) {
      throw new ValidationException(
        `Cannot delete element: inspection must be IN_PROGRESS, got ${inspection.status}`,
      );
    }

    // Validate room is not frozen
    const roomId = RoomId.fromString(element.roomId);
    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${element.roomId} not found in inspection ${element.inspectionId}`,
      );
    }

    if (room.status === RoomStatus.FROZEN) {
      throw new ValidationException(
        `Cannot delete element: room ${element.roomId} is FROZEN`,
      );
    }

    await this.elementRepository.delete(elementId);

    this.logger.log(`Element deleted: ${command.elementId}`);
  }
}
