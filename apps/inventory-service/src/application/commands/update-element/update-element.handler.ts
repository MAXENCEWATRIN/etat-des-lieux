import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { UpdateElementCommand } from './update-element.command';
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

export interface UpdateElementResult {
  id: string;
  condition: string;
  description: string;
}

@CommandHandler(UpdateElementCommand)
export class UpdateElementHandler
  implements ICommandHandler<UpdateElementCommand, UpdateElementResult>
{
  private readonly logger = new Logger(UpdateElementHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
  ) {}

  async execute(command: UpdateElementCommand): Promise<UpdateElementResult> {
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
        `Cannot update element: inspection must be IN_PROGRESS, got ${inspection.status}`,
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
        `Cannot update element: room ${element.roomId} is FROZEN`,
      );
    }

    // Apply updates
    if (command.condition !== undefined) {
      element.updateCondition(command.condition);
    }

    if (command.description !== undefined) {
      element.updateDescription(command.description);
    }

    await this.elementRepository.save(element);

    this.logger.log(`Element updated: ${command.elementId}`);

    return {
      id: element.id.value,
      condition: element.condition,
      description: element.description,
    };
  }
}
