import { v4 as uuidv4, validate as uuidValidate } from 'uuid';

export abstract class Identifier<T = string> {
  constructor(public readonly value: T) {
    Object.freeze(this);
  }

  equals(other: Identifier<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (!(other instanceof this.constructor)) {
      return false;
    }
    return this.value === other.value;
  }

  toString(): string {
    return String(this.value);
  }
}

export abstract class UUIDIdentifier extends Identifier<string> {
  constructor(value?: string) {
    if (value !== undefined) {
      if (!uuidValidate(value)) {
        throw new Error(`Invalid UUID format: ${value}`);
      }
      super(value);
    } else {
      super(uuidv4());
    }
  }

  static generate<T extends UUIDIdentifier>(
    this: new (value?: string) => T
  ): T {
    return new this();
  }
}
