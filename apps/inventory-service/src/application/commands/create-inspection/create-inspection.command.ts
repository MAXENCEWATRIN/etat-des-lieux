import { InspectionType } from '@inventory-poc/shared-kernel';

export class CreateInspectionCommand {
  constructor(
    public readonly propertyId: string,
    public readonly type: InspectionType,
    public readonly scheduledDate: Date | null = null,
  ) {}
}
