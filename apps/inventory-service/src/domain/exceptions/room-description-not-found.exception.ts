import { EntityNotFoundException } from '@inventory-poc/ddd-building-blocks';

export class RoomDescriptionNotFoundException extends EntityNotFoundException {
  constructor(descriptionId: string) {
    super('RoomDescription', descriptionId);
  }
}
