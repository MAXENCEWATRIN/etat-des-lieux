import { EntityNotFoundException } from '@inventory-poc/ddd-building-blocks';

export class ElementNotFoundException extends EntityNotFoundException {
  constructor(elementId: string) {
    super('Element', elementId);
  }
}
