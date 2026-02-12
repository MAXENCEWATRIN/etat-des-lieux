import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import {
  GetRoomDescriptionsByInspectionQuery,
  GetRoomDescriptionsByPropertyQuery,
} from './get-room-descriptions.query';
import {
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, PropertyId } from '../../../domain/identifiers';
import { RoomDescription } from '../../../domain/entities';

interface RoomDescriptionDto {
  id: string;
  inspectionId: string;
  roomId: string;
  roomName: string;
  rawTranscription: string;
  improvedTranscription: string | null;
  audioDurationSeconds: number | null;
  createdAt: Date;
  updatedAt: Date;
}

function toDto(entity: RoomDescription): RoomDescriptionDto {
  return {
    id: entity.id.value,
    inspectionId: entity.inspectionId.value,
    roomId: entity.roomId.value,
    roomName: entity.roomName,
    rawTranscription: entity.rawTranscription,
    improvedTranscription: entity.improvedTranscription,
    audioDurationSeconds: entity.audioDurationSeconds,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

@QueryHandler(GetRoomDescriptionsByInspectionQuery)
export class GetRoomDescriptionsByInspectionHandler
  implements IQueryHandler<GetRoomDescriptionsByInspectionQuery, RoomDescriptionDto[]>
{
  constructor(
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
  ) {}

  async execute(query: GetRoomDescriptionsByInspectionQuery): Promise<RoomDescriptionDto[]> {
    const inspectionId = InspectionId.fromString(query.inspectionId);
    const descriptions = await this.roomDescriptionRepository.findByInspectionId(inspectionId);
    return descriptions.map(toDto);
  }
}

@QueryHandler(GetRoomDescriptionsByPropertyQuery)
export class GetRoomDescriptionsByPropertyHandler
  implements IQueryHandler<GetRoomDescriptionsByPropertyQuery, RoomDescriptionDto[]>
{
  constructor(
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
  ) {}

  async execute(query: GetRoomDescriptionsByPropertyQuery): Promise<RoomDescriptionDto[]> {
    const propertyId = PropertyId.fromString(query.propertyId);
    const descriptions = await this.roomDescriptionRepository.findByPropertyId(propertyId);
    return descriptions.map(toDto);
  }
}
