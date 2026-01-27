import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { AddRoomCommand } from './add-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';

interface AddRoomResult {
  roomId: string;
  roomName: string;
}

@CommandHandler(AddRoomCommand)
export class AddRoomHandler
  implements ICommandHandler<AddRoomCommand, AddRoomResult>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: AddRoomCommand): Promise<AddRoomResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Add room via domain method
    const room = inspection.addRoom(command.roomName, command.orderIndex);

    // Persist changes
    await this.inspectionRepository.save(inspection);

    // Publish domain events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return {
      roomId: room.id.value,
      roomName: room.name,
    };
  }
}
