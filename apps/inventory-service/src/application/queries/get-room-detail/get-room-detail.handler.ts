import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetRoomDetailQuery } from './get-room-detail.query';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import { InspectionStatus, PointCategory, PointStatus } from '@inventory-poc/shared-kernel';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface AudioSegmentDto {
  id: string;
  rawTranscription: string;
  audioDurationSeconds: number | null;
  orderIndex: number;
  createdAt: Date;
}

export interface AttentionPointSummaryDto {
  id: string;
  category: PointCategory;
  currentDescription: string;
  currentStatus: PointStatus;
  isClosed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface HistoricalInspectionPointsDto {
  inspectionId: string;
  inspectionDate: Date | null;
  inspectionType: string;
  points: AttentionPointSummaryDto[];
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
  currentAttentionPoints: AttentionPointSummaryDto[];
  historicalAttentionPoints: HistoricalInspectionPointsDto[];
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
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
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

    // 3. Load all attention points for this property
    const allAttentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );

    // 4. Current attention points: belong to this inspection + same roomName
    const currentAttentionPoints: AttentionPointSummaryDto[] = allAttentionPoints
      .filter(
        (p) => p.inspectionId === query.inspectionId && p.roomName === room.name,
      )
      .map((p) => ({
        id: p.id.value,
        category: p.category,
        currentDescription: p.currentDescription,
        currentStatus: p.currentStatus,
        isClosed: p.isClosed,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }));

    // 5. Historical attention points: same propertyId + same roomName, different inspectionId
    //    Only from COMPLETED or SIGNED inspections
    const historicalPoints = allAttentionPoints.filter(
      (p) =>
        p.roomName === room.name &&
        p.inspectionId !== null &&
        p.inspectionId !== query.inspectionId,
    );

    // Group historical points by inspectionId, then load inspection details
    const historicalByInspectionId = new Map<string, typeof historicalPoints>();
    for (const point of historicalPoints) {
      const iid = point.inspectionId as string;
      if (!historicalByInspectionId.has(iid)) {
        historicalByInspectionId.set(iid, []);
      }
      historicalByInspectionId.get(iid)!.push(point);
    }

    // Load historical inspections in parallel to get their date and type
    const historicalAttentionPoints: HistoricalInspectionPointsDto[] = [];

    for (const [histInspectionId, points] of historicalByInspectionId.entries()) {
      const histInspection = await this.inspectionRepository.findById(
        InspectionId.fromString(histInspectionId),
      );

      // Only include COMPLETED or SIGNED inspections
      if (
        !histInspection ||
        (histInspection.status !== InspectionStatus.COMPLETED &&
          histInspection.status !== InspectionStatus.SIGNED)
      ) {
        continue;
      }

      historicalAttentionPoints.push({
        inspectionId: histInspectionId,
        inspectionDate: histInspection.scheduledDate,
        inspectionType: histInspection.type,
        points: points.map((p) => ({
          id: p.id.value,
          category: p.category,
          currentDescription: p.currentDescription,
          currentStatus: p.currentStatus,
          isClosed: p.isClosed,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
        })),
      });
    }

    // 6. Map photos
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
      currentAttentionPoints,
      historicalAttentionPoints,
    };
  }
}
