import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { inArray } from 'drizzle-orm';
import { GetAttentionPointHistoryQuery } from './get-attention-point-history.query';
import { AttentionPointHistoryDto, ReviewHistoryDto, PhotoDto } from '../../dtos';
import {
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { AttentionPointId } from '../../../domain/identifiers';
import { AttentionPointNotFoundException } from '../../../domain/exceptions';
import { DRIZZLE_DB } from '../../../infrastructure/persistence/drizzle/drizzle.module';
import * as schema from '../../../infrastructure/persistence/drizzle/schema';

@QueryHandler(GetAttentionPointHistoryQuery)
export class GetAttentionPointHistoryHandler
  implements IQueryHandler<GetAttentionPointHistoryQuery, AttentionPointHistoryDto>
{
  constructor(
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async execute(query: GetAttentionPointHistoryQuery): Promise<AttentionPointHistoryDto> {
    const attentionPointId = AttentionPointId.fromString(query.attentionPointId);

    const attentionPoint = await this.attentionPointRepository.findById(attentionPointId);
    if (!attentionPoint) {
      throw new AttentionPointNotFoundException(query.attentionPointId);
    }

    // Collect all photo IDs from reviews
    const allPhotoIds = attentionPoint.reviews.flatMap((review) =>
      review.photos360Ids.map((id) => id.value)
    );

    // Fetch photo data if there are photos
    const photosMap = new Map<string, PhotoDto>();
    if (allPhotoIds.length > 0) {
      const photoRows = await this.db
        .select({
          id: schema.photos360.id,
          storageUrl: schema.photos360.storageUrl,
          thumbnailUrl: schema.photos360.thumbnailUrl,
        })
        .from(schema.photos360)
        .where(inArray(schema.photos360.id, allPhotoIds));

      for (const photo of photoRows) {
        photosMap.set(photo.id, {
          id: photo.id,
          storageUrl: photo.storageUrl,
          thumbnailUrl: photo.thumbnailUrl,
        });
      }
    }

    const reviews: ReviewHistoryDto[] = attentionPoint.reviews.map((review) => {
      const photoIds = review.photos360Ids.map((id) => id.value);
      const photos = photoIds
        .map((id) => photosMap.get(id))
        .filter((p): p is PhotoDto => p !== undefined);

      return {
        id: review.id.value,
        transcription: review.voiceNote.displayTranscription,
        statusBefore: review.statusBefore,
        statusAfter: review.statusAfter,
        photos360Ids: photoIds,
        photos,
        createdAt: review.createdAt,
      };
    });

    return {
      id: attentionPoint.id.value,
      propertyId: attentionPoint.propertyId.value,
      roomName: attentionPoint.roomName,
      category: attentionPoint.category,
      currentStatus: attentionPoint.currentStatus,
      currentDescription: attentionPoint.currentDescription,
      isClosed: attentionPoint.isClosed,
      reviews,
      totalReviews: reviews.length,
      createdAt: attentionPoint.createdAt,
      updatedAt: attentionPoint.updatedAt,
    };
  }
}
