import { Entity, ValidationException } from '@inventory-poc/ddd-building-blocks';
import { ElementId } from '../identifiers';
import { ElementCondition } from '../value-objects';

interface ElementProps {
  inspectionId: string;
  roomId: string;
  natureId: string;
  typeId: string;
  condition: ElementCondition;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ElementCreateProps {
  inspectionId: string;
  roomId: string;
  natureId: string;
  typeId: string;
  condition?: ElementCondition;
  description: string;
}

interface ElementReconstituteProps {
  id: ElementId;
  inspectionId: string;
  roomId: string;
  natureId: string;
  typeId: string;
  condition: ElementCondition;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Element extends Entity<ElementId> {
  private readonly _inspectionId: string;
  private readonly _roomId: string;
  private _natureId: string;
  private _typeId: string;
  private _condition: ElementCondition;
  private _description: string;
  private readonly _createdAt: Date;
  private _updatedAt: Date;

  private constructor(id: ElementId, props: ElementProps) {
    super(id);
    this._inspectionId = props.inspectionId;
    this._roomId = props.roomId;
    this._natureId = props.natureId;
    this._typeId = props.typeId;
    this._condition = props.condition;
    this._description = props.description;
    this._createdAt = props.createdAt;
    this._updatedAt = props.updatedAt;
  }

  static create(props: ElementCreateProps): Element {
    Element.validateDescription(props.description);

    const now = new Date();
    return new Element(ElementId.create(), {
      inspectionId: props.inspectionId,
      roomId: props.roomId,
      natureId: props.natureId,
      typeId: props.typeId,
      condition: props.condition ?? ElementCondition.NON_VERIFIE,
      description: props.description.trim(),
      createdAt: now,
      updatedAt: now,
    });
  }

  static reconstitute(props: ElementReconstituteProps): Element {
    return new Element(props.id, {
      inspectionId: props.inspectionId,
      roomId: props.roomId,
      natureId: props.natureId,
      typeId: props.typeId,
      condition: props.condition,
      description: props.description,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }

  private static validateDescription(description: string): void {
    if (!description || description.trim().length === 0) {
      throw new ValidationException('Description is required');
    }
  }

  get inspectionId(): string {
    return this._inspectionId;
  }

  get roomId(): string {
    return this._roomId;
  }

  get natureId(): string {
    return this._natureId;
  }

  get typeId(): string {
    return this._typeId;
  }

  get condition(): ElementCondition {
    return this._condition;
  }

  get description(): string {
    return this._description;
  }

  get createdAt(): Date {
    return new Date(this._createdAt.getTime());
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt.getTime());
  }

  updateCondition(condition: ElementCondition): void {
    this._condition = condition;
    this._updatedAt = new Date();
  }

  updateDescription(description: string): void {
    Element.validateDescription(description);
    this._description = description.trim();
    this._updatedAt = new Date();
  }

  updateNatureAndType(natureId: string, typeId: string): void {
    this._natureId = natureId;
    this._typeId = typeId;
    this._updatedAt = new Date();
  }
}
