import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetRoomDetailQuery } from './get-room-detail.query';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface AudioSegmentDto {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
  createdAt: Date;
}

export interface ElementSummaryDto {
  id: string;
  natureId: string;
  natureCode: string;
  natureLabel: string;
  typeId: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Photo360SummaryDto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
  capturedAt: Date;
}

export interface RoomDetailDto {
  id: string;
  name: string;
  status: RoomStatus;
  orderIndex: number;
  consolidationText: string | null;
  enrichedConsolidationText: string | null;
  photos360: Photo360SummaryDto[];
  audioSegments: AudioSegmentDto[];
  elements: ElementSummaryDto[];
}

@QueryHandler(GetRoomDetailQuery)
export class GetRoomDetailHandler
  implements IQueryHandler<GetRoomDetailQuery, RoomDetailDto>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
  ) {}

  async execute(query: GetRoomDetailQuery): Promise<RoomDetailDto> {
    const inspectionId = InspectionId.fromString(query.inspectionId);
    const roomId = RoomId.fromString(query.roomId);

    // 1. Load current inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(query.inspectionId);
    }

    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${query.roomId} not found in inspection ${query.inspectionId}`,
      );
    }

    // 2. Load audio segments for this inspection + room, ordered by orderIndex
    const allDescriptions = await this.roomDescriptionRepository.findByInspectionId(inspectionId);
    const audioSegments: AudioSegmentDto[] = allDescriptions
      .filter((d) => d.roomId.value === query.roomId)
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((d) => ({
        id: d.id.value,
        rawTranscription: d.rawTranscription,
        audioDurationSeconds: d.audioDurationSeconds,
        orderIndex: d.orderIndex,
        createdAt: d.createdAt,
      }));

    // 3. Load elements for this inspection + room
    const rawElements = await this.elementRepository.findByInspectionAndRoom(
      query.inspectionId,
      query.roomId,
    );

    // 4. Enrich elements with nature/type labels
    let elements: ElementSummaryDto[] = [];
    if (rawElements.length > 0) {
      const natures = await this.elementReferenceRepository.findAllNatures();
      const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();
      const natureMap = new Map(natures.map((n) => [n.id, n]));

      elements = rawElements.map((element) => {
        const nature = natureMap.get(element.natureId);
        const typesForNature = typesGrouped.get(element.natureId) ?? [];
        const type = typesForNature.find((t) => t.id === element.typeId);

        return {
          id: element.id.value,
          natureId: element.natureId,
          natureCode: nature?.code ?? '',
          natureLabel: nature?.label ?? '',
          typeId: element.typeId,
          typeCode: type?.code ?? '',
          typeLabel: type?.label ?? '',
          condition: element.condition,
          description: element.description,
          createdAt: element.createdAt,
          updatedAt: element.updatedAt,
        };
      });
    }

    // 5. Map photos
    const photos360: Photo360SummaryDto[] = Array.from(room.photos360.entries()).map(
      ([id, metadata]) => ({
        id,
        storageUrl: metadata.storageUrl,
        thumbnailUrl: metadata.thumbnailUrl,
        capturedAt: metadata.capturedAt,
      }),
    );

    return {
      id: room.id.value,
      name: room.name,
      status: room.status,
      orderIndex: room.orderIndex,
      consolidationText: room.consolidationText,
      enrichedConsolidationText: room.enrichedConsolidationText,
      photos360,
      audioSegments,
      elements,
    };
  }
}
