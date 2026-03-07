import { ElementId } from '../identifiers';
import { Element } from '../entities';

export interface IElementRepository {
  findById(id: ElementId): Promise<Element | null>;
  findByInspectionAndRoom(inspectionId: string, roomId: string): Promise<Element[]>;
  findByInspectionId(inspectionId: string): Promise<Element[]>;
  save(element: Element): Promise<void>;
  delete(id: ElementId): Promise<boolean>;
}

export const ELEMENT_REPOSITORY = Symbol('ELEMENT_REPOSITORY');
