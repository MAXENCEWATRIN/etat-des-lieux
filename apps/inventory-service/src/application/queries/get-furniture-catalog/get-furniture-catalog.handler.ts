import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetFurnitureCatalogQuery } from './get-furniture-catalog.query';
import {
  IFurnitureReferenceRepository,
  FURNITURE_REFERENCE_REPOSITORY,
  FurnitureCategoryRef,
} from '../../../domain/repositories';

@QueryHandler(GetFurnitureCatalogQuery)
export class GetFurnitureCatalogHandler
  implements IQueryHandler<GetFurnitureCatalogQuery, FurnitureCategoryRef[]>
{
  constructor(
    @Inject(FURNITURE_REFERENCE_REPOSITORY)
    private readonly furnitureReferenceRepository: IFurnitureReferenceRepository,
  ) {}

  async execute(_query: GetFurnitureCatalogQuery): Promise<FurnitureCategoryRef[]> {
    return this.furnitureReferenceRepository.findAllCategories();
  }
}
