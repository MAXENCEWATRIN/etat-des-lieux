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

    // Auto-create rooms from property configuration
    if (property.roomConfigs && property.roomConfigs.length > 0) {
      let orderIndex = 0;
      for (const config of property.roomConfigs) {
        const label = this.getRoomLabel(config.type);
        if (config.count === 1) {
          inspection.addRoom(label, orderIndex++);
        } else {
          for (let i = 1; i <= config.count; i++) {
            inspection.addRoom(`${label} ${i}`, orderIndex++);
          }
        }
      }
    }

    // Persist
    await this.inspectionRepository.save(inspection);

    // Publish domain events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return inspection.id.value;
  }

  private getRoomLabel(type: string): string {
    const labels: Record<string, string> = {
      KITCHEN: 'Cuisine',
      LIVING_ROOM: 'Salon',
      DINING_ROOM: 'Salle à manger',
      BEDROOM: 'Chambre',
      OFFICE: 'Bureau',
      BATHROOM: 'Salle de bain',
      SHOWER_ROOM: 'Salle de douche',
      TOILET: 'Toilettes',
      BATHROOM_WITH_TOILET: 'Salle de bain avec WC',
      BALCONY_TERRACE: 'Balcon / Terrasse',
      ENTRANCE: 'Entrée',
      STORAGE_ROOM: 'Cagibi',
      UTILITY_ROOM: 'Cellier',
      LOGGIA: 'Loggia',
    };
    return labels[type] ?? type;
  }
}
