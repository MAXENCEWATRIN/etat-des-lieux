import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { CreateInspectionCommand } from './create-inspection.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { PropertyId } from '../../../domain/identifiers';
import { InventoryInspection } from '../../../domain/aggregates';
import { PropertyNotFoundException } from '../../../domain/exceptions';

@CommandHandler(CreateInspectionCommand)
export class CreateInspectionHandler
  implements ICommandHandler<CreateInspectionCommand, string>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateInspectionCommand): Promise<string> {
    const propertyId = PropertyId.fromString(command.propertyId);

    // Verify property exists
    const property = await this.propertyRepository.findById(propertyId);
    if (!property) {
      throw new PropertyNotFoundException(command.propertyId);
    }

    // Create inspection via domain factory
    const inspection = InventoryInspection.create(
      propertyId,
      command.type,
      command.scheduledDate,
    );

    // Persist
    await this.inspectionRepository.save(inspection);

    // Publish domain events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return inspection.id.value;
  }
}
