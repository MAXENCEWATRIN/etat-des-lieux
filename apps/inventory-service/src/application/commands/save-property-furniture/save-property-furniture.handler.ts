import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { SavePropertyFurnitureCommand } from './save-property-furniture.command';
import {
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
} from '../../../domain/repositories';

@CommandHandler(SavePropertyFurnitureCommand)
export class SavePropertyFurnitureHandler
  implements ICommandHandler<SavePropertyFurnitureCommand, void>
{
  constructor(
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
  ) {}

  async execute(command: SavePropertyFurnitureCommand): Promise<void> {
    await this.furnitureItemRepository.saveItems(
      command.propertyId,
      command.items.map((item) => ({
        roomType: item.roomType,
        roomIndex: item.roomIndex,
        catalogItemId: item.catalogItemId ?? null,
        customLabel: item.customLabel ?? null,
        expectedQuantity: item.expectedQuantity,
      })),
    );
  }
}
