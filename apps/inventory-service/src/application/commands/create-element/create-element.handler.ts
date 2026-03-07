import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CreateElementCommand } from './create-element.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { Element } from '../../../domain/entities';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';
import { InspectionStatus } from '@inventory-poc/shared-kernel';

export interface CreateElementResult {
  id: string;
  inspectionId: string;
  roomId: string;
  natureId: string;
  typeId: string;
  condition: string;
  description: string;
}

@CommandHandler(CreateElementCommand)
export class CreateElementHandler
  implements ICommandHandler<CreateElementCommand, CreateElementResult>
{
  private readonly logger = new Logger(CreateElementHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
  ) {}

  async execute(command: CreateElementCommand): Promise<CreateElementResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    // Validate inspection exists and is in progress
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    if (inspection.status !== InspectionStatus.IN_PROGRESS) {
      throw new ValidationException(
        `Cannot create element: inspection must be IN_PROGRESS, got ${inspection.status}`,
      );
    }

    // Validate room exists and is not frozen
    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${command.roomId} not found in inspection ${command.inspectionId}`,
      );
    }

    if (room.status === RoomStatus.FROZEN) {
      throw new ValidationException(
        `Cannot create element: room ${command.roomId} is FROZEN`,
      );
    }

    // Create and persist element
    const element = Element.create({
      inspectionId: command.inspectionId,
      roomId: command.roomId,
      natureId: command.natureId,
      typeId: command.typeId,
      condition: command.condition,
      description: command.description,
    });

    await this.elementRepository.save(element);

    this.logger.log(
      `Element created: ${element.id.value} for inspection ${command.inspectionId} room ${command.roomId}`,
    );

    return {
      id: element.id.value,
      inspectionId: element.inspectionId,
      roomId: element.roomId,
      natureId: element.natureId,
      typeId: element.typeId,
      condition: element.condition,
      description: element.description,
    };
  }
}
