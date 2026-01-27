import { EntityNotFoundException } from '@inventory-poc/ddd-building-blocks';

export class AttentionPointNotFoundException extends EntityNotFoundException {
  constructor(pointId: string) {
    super('AttentionPoint', pointId);
  }
}
