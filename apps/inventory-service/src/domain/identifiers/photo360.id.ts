import { UUIDIdentifier } from '@inventory-poc/ddd-building-blocks';

export class Photo360Id extends UUIDIdentifier {
  static create(): Photo360Id {
    return new Photo360Id();
  }

  static fromString(value: string): Photo360Id {
    return new Photo360Id(value);
  }
}
