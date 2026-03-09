import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class FurnitureAssessmentId extends UUIDIdentifier {
  static create(): FurnitureAssessmentId {
    return new FurnitureAssessmentId();
  }

  static fromString(value: string): FurnitureAssessmentId {
    return new FurnitureAssessmentId(value);
  }
}
