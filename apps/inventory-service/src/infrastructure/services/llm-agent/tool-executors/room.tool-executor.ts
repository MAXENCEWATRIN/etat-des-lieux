import { Injectable, Inject, Logger } from '@nestjs/common';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../../domain/repositories';
import { InspectionId } from '../../../../domain/identifiers';

export interface CreateRoomResult {
  roomId: string;
  roomName: string;
}

@Injectable()
export class RoomToolExecutor {
  private readonly logger = new Logger(RoomToolExecutor.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
  ) {}

  async createRoom(
    inspectionId: string,
    name: string,
    orderIndex?: number,
  ): Promise<CreateRoomResult> {
    const id = InspectionId.fromString(inspectionId);
    const inspection = await this.inspectionRepository.findById(id);

    if (!inspection) {
      throw new Error(`Inspection not found: ${inspectionId}`);
    }

    const room = inspection.addRoom(name, orderIndex);
    await this.inspectionRepository.save(inspection);

    this.logger.debug(`Room created: ${room.name} (${room.id.value}) in inspection ${inspectionId}`);

    return {
      roomId: room.id.value,
      roomName: room.name,
    };
  }
}
