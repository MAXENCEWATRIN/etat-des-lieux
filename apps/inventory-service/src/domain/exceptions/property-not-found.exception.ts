import { EntityNotFoundException } from '@inventory-poc/ddd-building-blocks';

export class PropertyNotFoundException extends EntityNotFoundException {
  constructor(propertyId: string) {
    super('Property', propertyId);
  }
}
