import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class PointReviewId extends UUIDIdentifier {
  static create(): PointReviewId {
    return new PointReviewId();
  }

  static fromString(value: string): PointReviewId {
    return new PointReviewId(value);
  }
}
