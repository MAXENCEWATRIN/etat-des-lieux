export interface ElementNatureRef {
  id: string;
  code: string;
  label: string;
  displayOrder: number;
}

export interface ElementTypeRef {
  id: string;
  natureId: string;
  code: string;
  label: string;
  displayOrder: number;
}

export interface IElementReferenceRepository {
  findAllNatures(): Promise<ElementNatureRef[]>;
  findTypesByNatureId(natureId: string): Promise<ElementTypeRef[]>;
  findAllTypesGroupedByNature(): Promise<Map<string, ElementTypeRef[]>>;
  findNatureByCode(code: string): Promise<ElementNatureRef | null>;
  findTypeByNatureAndCode(natureId: string, typeCode: string): Promise<ElementTypeRef | null>;
}

export const ELEMENT_REFERENCE_REPOSITORY = Symbol('ELEMENT_REFERENCE_REPOSITORY');
