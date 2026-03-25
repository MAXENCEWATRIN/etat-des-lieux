import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { AddRoomCommand } from './add-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, PropertyId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';

const ROOM_NAME_TO_TYPE: Record<string, string> = {
  'cuisine': 'KITCHEN',
  'salon': 'LIVING_ROOM',
  'salle à manger': 'DINING_ROOM',
  'salle a manger': 'DINING_ROOM',
  'chambre': 'BEDROOM',
  'bureau': 'OFFICE',
  'salle de bain': 'BATHROOM',
  'salle de douche': 'SHOWER_ROOM',
  'toilettes': 'TOILET',
  'wc': 'TOILET',
  'salle de bain avec wc': 'BATHROOM_WITH_TOILET',
  'balcon / terrasse': 'BALCONY_TERRACE',
  'balcon': 'BALCONY_TERRACE',
  'terrasse': 'BALCONY_TERRACE',
  'entrée': 'ENTRANCE',
  'entree': 'ENTRANCE',
  'hall': 'ENTRANCE',
  'vestibule': 'ENTRANCE',
  'cagibi': 'STORAGE_ROOM',
  'débarras': 'STORAGE_ROOM',
  'debarras': 'STORAGE_ROOM',
  'cellier': 'UTILITY_ROOM',
  'loggia': 'LOGGIA',
};

interface AddRoomResult {
  roomId: string;
  roomName: string;
}

@CommandHandler(AddRoomCommand)
export class AddRoomHandler
  implements ICommandHandler<AddRoomCommand, AddRoomResult>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: AddRoomCommand): Promise<AddRoomResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Add room via domain method
    const room = inspection.addRoom(command.roomName, command.orderIndex);

    // Persist changes
    await this.inspectionRepository.save(inspection);

    // Publish domain events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    // Sync room to property roomConfigs
    const property = await this.propertyRepository.findById(
      PropertyId.fromString(inspection.propertyId.value),
    );
    if (property) {
      const normalizedName = command.roomName.trim().toLowerCase();
      const roomType = ROOM_NAME_TO_TYPE[normalizedName];
      const existingConfig = property.roomConfigs.find((c) =>
        roomType ? c.type === roomType : c.type === command.roomName,
      );
      if (existingConfig) {
        existingConfig.count += 1;
      } else {
        property.roomConfigs.push({ type: roomType ?? command.roomName, count: 1 });
      }
      await this.propertyRepository.save(property);
    }

    return {
      roomId: room.id.value,
      roomName: room.name,
    };
  }
}
