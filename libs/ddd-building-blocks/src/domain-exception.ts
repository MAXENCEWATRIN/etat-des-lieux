export abstract class DomainException extends Error {
  public readonly code: string;

  protected constructor(message: string, code: string) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class EntityNotFoundException extends DomainException {
  constructor(entityName: string, id: string) {
    super(`${entityName} with id '${id}' not found`, 'ENTITY_NOT_FOUND');
  }
}

export class InvalidOperationException extends DomainException {
  constructor(message: string) {
    super(message, 'INVALID_OPERATION');
  }
}

export class ValidationException extends DomainException {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
  }
}
