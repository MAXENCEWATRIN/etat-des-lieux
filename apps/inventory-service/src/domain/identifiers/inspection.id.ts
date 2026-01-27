import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class InspectionId extends UUIDIdentifier {
  static create(): InspectionId {
    return new InspectionId();
  }

  static fromString(value: string): InspectionId {
    return new InspectionId(value);
  }
}
