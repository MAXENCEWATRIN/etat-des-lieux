import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { UpsertFurnitureAssessmentCommand } from './upsert-furniture-assessment.command';
import {
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  FurnitureAssessment,
} from '../../../domain/repositories';

@CommandHandler(UpsertFurnitureAssessmentCommand)
export class UpsertFurnitureAssessmentHandler
  implements ICommandHandler<UpsertFurnitureAssessmentCommand, FurnitureAssessment>
{
  constructor(
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
  ) {}

  async execute(command: UpsertFurnitureAssessmentCommand): Promise<FurnitureAssessment> {
    return this.furnitureItemRepository.upsertAssessment({
      furnitureItemId: command.furnitureItemId,
      inspectionId: command.inspectionId,
      roomId: command.roomId,
      observedQuantity: command.data.observedQuantity,
      condition: command.data.condition,
      comment: command.data.comment ?? null,
    });
  }
}
