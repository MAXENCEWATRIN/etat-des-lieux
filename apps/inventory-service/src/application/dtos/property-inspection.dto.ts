import { InspectionStatus, InspectionType } from '@inventory-poc/shared-kernel';

export interface PropertyInspectionDto {
  id: string;
  propertyId: string;
  type: InspectionType;
  status: InspectionStatus;
  scheduledDate: Date | null;
  agentId: string | null;
  roomCount: number;
  createdAt: Date;
  updatedAt: Date;
}
