export abstract class ValueObject<T extends Record<string, unknown>> {
  protected readonly props: Readonly<T>;

  protected constructor(props: T) {
    this.props = Object.freeze({ ...props });
    Object.freeze(this);
  }

  equals(other: ValueObject<T>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (!(other instanceof this.constructor)) {
      return false;
    }
    return JSON.stringify(this.props) === JSON.stringify(other.props);
  }

  protected static validateNotEmpty(value: string, fieldName: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error(`${fieldName} cannot be empty`);
    }
  }

  protected static validatePositive(value: number, fieldName: string): void {
    if (value < 0) {
      throw new Error(`${fieldName} must be positive`);
    }
  }
}
