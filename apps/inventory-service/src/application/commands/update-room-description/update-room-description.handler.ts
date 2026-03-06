import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpdateRoomDescriptionCommand } from './update-room-description.command';
import {
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
} from '../../../domain/repositories';
import { RoomDescriptionId } from '../../../domain/identifiers';
import { RoomDescriptionNotFoundException } from '../../../domain/exceptions';

@CommandHandler(UpdateRoomDescriptionCommand)
export class UpdateRoomDescriptionHandler
  implements ICommandHandler<UpdateRoomDescriptionCommand, void>
{
  constructor(
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
  ) {}

  async execute(command: UpdateRoomDescriptionCommand): Promise<void> {
    const id = RoomDescriptionId.fromString(command.roomDescriptionId);

    const description = await this.roomDescriptionRepository.findById(id);
    if (!description) {
      throw new RoomDescriptionNotFoundException(command.roomDescriptionId);
    }

    // RoomDescription is now immutable: raw transcriptions are persisted as audio segments.
    // This command is kept for backward compatibility but is a no-op.
  }
}
