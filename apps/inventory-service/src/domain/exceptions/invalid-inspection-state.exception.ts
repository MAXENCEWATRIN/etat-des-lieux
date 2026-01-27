import { InvalidOperationException } from '@inventory-poc/ddd-building-blocks';
import { InspectionStatus } from '@inventory-poc/shared-kernel';

export class InvalidInspectionStateException extends InvalidOperationException {
  constructor(
    currentStatus: InspectionStatus,
    attemptedAction: string,
  ) {
    super(
      `Cannot ${attemptedAction} when inspection is in '${currentStatus}' status`,
    );
  }
}
