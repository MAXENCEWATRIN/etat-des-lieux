import { EntityNotFoundException } from '@inventory-poc/ddd-building-blocks';

export class InspectionNotFoundException extends EntityNotFoundException {
  constructor(inspectionId: string) {
    super('Inspection', inspectionId);
  }
}
