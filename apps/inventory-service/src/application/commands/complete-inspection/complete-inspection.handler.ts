import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CompleteInspectionCommand } from './complete-inspection.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';

@CommandHandler(CompleteInspectionCommand)
export class CompleteInspectionHandler
  implements ICommandHandler<CompleteInspectionCommand, void>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CompleteInspectionCommand): Promise<void> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Complete via domain method (validates business rules)
    inspection.complete();

    // Persist
    await this.inspectionRepository.save(inspection);

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));
  }
}
