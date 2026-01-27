import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetInspectionWithHistoryQuery } from './get-inspection-with-history.query';
import {
  InspectionWithHistoryDto,
  RoomDto,
  Photo360Dto,
  AttentionPointDto,
  PointReviewDto,
} from '../../dtos';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { Room } from '../../../domain/entities';
import { Photo360Metadata } from '../../../domain/value-objects';

@QueryHandler(GetInspectionWithHistoryQuery)
export class GetInspectionWithHistoryHandler
  implements IQueryHandler<GetInspectionWithHistoryQuery, InspectionWithHistoryDto>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
  ) {}

  async execute(query: GetInspectionWithHistoryQuery): Promise<InspectionWithHistoryDto> {
    const inspectionId = InspectionId.fromString(query.inspectionId);

    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(query.inspectionId);
    }

    // Get attention points for this property
    const attentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );

    // Map rooms
    const rooms: RoomDto[] = Array.from(inspection.rooms.values()).map((room) =>
      this.mapRoom(room),
    );

    // Map attention points
    const attentionPointDtos: AttentionPointDto[] = attentionPoints.map((point) =>
      this.mapAttentionPoint(point),
    );

    return {
      id: inspection.id.value,
      propertyId: inspection.propertyId.value,
      type: inspection.type,
      status: inspection.status,
      scheduledDate: inspection.scheduledDate,
      agentId: inspection.agentId,
      tenantId: inspection.tenantId,
      pdfUrl: inspection.pdfUrl,
      rooms: rooms.sort((a, b) => a.orderIndex - b.orderIndex),
      attentionPoints: attentionPointDtos,
      createdAt: inspection.createdAt,
      updatedAt: inspection.updatedAt,
    };
  }

  private mapRoom(room: Room): RoomDto {
    const photos: Photo360Dto[] = Array.from(room.photos360.entries()).map(
      ([id, metadata]) => this.mapPhoto(id, metadata),
    );

    return {
      id: room.id.value,
      name: room.name,
      orderIndex: room.orderIndex,
      photos360: photos,
      createdAt: room.createdAt,
    };
  }

  private mapPhoto(id: string, metadata: Photo360Metadata): Photo360Dto {
    return {
      id,
      storageUrl: metadata.storageUrl,
      thumbnailUrl: metadata.thumbnailUrl,
      capturedAt: metadata.capturedAt,
    };
  }

  private mapAttentionPoint(point: import('../../../domain/entities').AttentionPoint): AttentionPointDto {
    const reviews: PointReviewDto[] = point.reviews.map((review) => ({
      id: review.id.value,
      transcription: review.voiceNote.displayTranscription,
      statusBefore: review.statusBefore,
      statusAfter: review.statusAfter,
      photos360Ids: review.photos360Ids.map((id) => id.value),
      createdAt: review.createdAt,
    }));

    return {
      id: point.id.value,
      roomName: point.roomName,
      category: point.category,
      currentStatus: point.currentStatus,
      currentDescription: point.currentDescription,
      isClosed: point.isClosed,
      reviews,
      createdAt: point.createdAt,
      updatedAt: point.updatedAt,
    };
  }
}
