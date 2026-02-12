import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { DeleteRoomDescriptionCommand } from './delete-room-description.command';
import {
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
} from '../../../domain/repositories';
import { RoomDescriptionId } from '../../../domain/identifiers';
import { RoomDescriptionNotFoundException } from '../../../domain/exceptions';

@CommandHandler(DeleteRoomDescriptionCommand)
export class DeleteRoomDescriptionHandler
  implements ICommandHandler<DeleteRoomDescriptionCommand, void>
{
  constructor(
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
  ) {}

  async execute(command: DeleteRoomDescriptionCommand): Promise<void> {
    const id = RoomDescriptionId.fromString(command.roomDescriptionId);

    const description = await this.roomDescriptionRepository.findById(id);
    if (!description) {
      throw new RoomDescriptionNotFoundException(command.roomDescriptionId);
    }

    await this.roomDescriptionRepository.delete(id);
  }
}
