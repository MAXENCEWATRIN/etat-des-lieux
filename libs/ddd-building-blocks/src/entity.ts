import { Identifier } from './identifier.js';

export abstract class Entity<TId extends Identifier> {
  constructor(public readonly id: TId) {}

  equals(other: Entity<TId>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (!(other instanceof this.constructor)) {
      return false;
    }
    return this.id.equals(other.id);
  }
}
