import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetRoomFurnitureAssessmentsQuery } from './get-room-furniture-assessments.query';
import {
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  FurnitureAssessmentWithRefs,
} from '../../../domain/repositories';

@QueryHandler(GetRoomFurnitureAssessmentsQuery)
export class GetRoomFurnitureAssessmentsHandler
  implements IQueryHandler<GetRoomFurnitureAssessmentsQuery, FurnitureAssessmentWithRefs[]>
{
  constructor(
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
  ) {}

  async execute(query: GetRoomFurnitureAssessmentsQuery): Promise<FurnitureAssessmentWithRefs[]> {
    return this.furnitureItemRepository.findAssessments(query.inspectionId, query.roomId);
  }
}
