import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetAttentionPointHistoryQuery } from './get-attention-point-history.query';
import { AttentionPointHistoryDto, ReviewHistoryDto } from '../../dtos';
import {
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { AttentionPointId } from '../../../domain/identifiers';
import { AttentionPointNotFoundException } from '../../../domain/exceptions';

@QueryHandler(GetAttentionPointHistoryQuery)
export class GetAttentionPointHistoryHandler
  implements IQueryHandler<GetAttentionPointHistoryQuery, AttentionPointHistoryDto>
{
  constructor(
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
  ) {}

  async execute(query: GetAttentionPointHistoryQuery): Promise<AttentionPointHistoryDto> {
    const attentionPointId = AttentionPointId.fromString(query.attentionPointId);

    const attentionPoint = await this.attentionPointRepository.findById(attentionPointId);
    if (!attentionPoint) {
      throw new AttentionPointNotFoundException(query.attentionPointId);
    }

    const reviews: ReviewHistoryDto[] = attentionPoint.reviews.map((review) => ({
      id: review.id.value,
      transcription: review.voiceNote.displayTranscription,
      statusBefore: review.statusBefore,
      statusAfter: review.statusAfter,
      photos360Ids: review.photos360Ids.map((id) => id.value),
      createdAt: review.createdAt,
    }));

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
