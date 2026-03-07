import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetElementReferencesQuery } from './get-element-references.query';
import {
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';

export interface ElementTypeRefDto {
  id: string;
  code: string;
  label: string;
}

export interface ElementNatureRefDto {
  id: string;
  code: string;
  label: string;
  types: ElementTypeRefDto[];
}

@QueryHandler(GetElementReferencesQuery)
export class GetElementReferencesHandler
  implements IQueryHandler<GetElementReferencesQuery, ElementNatureRefDto[]>
{
  constructor(
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
  ) {}

  async execute(_query: GetElementReferencesQuery): Promise<ElementNatureRefDto[]> {
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();

    return natures.map((nature) => {
      const types = typesGrouped.get(nature.id) ?? [];
      return {
        id: nature.id,
        code: nature.code,
        label: nature.label,
        types: types.map((t) => ({
          id: t.id,
          code: t.code,
          label: t.label,
        })),
      };
    });
  }
}
