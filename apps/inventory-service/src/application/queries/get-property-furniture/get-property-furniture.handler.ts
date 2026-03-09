import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetPropertyFurnitureQuery } from './get-property-furniture.query';
import {
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  PropertyFurnitureItem,
} from '../../../domain/repositories';

@QueryHandler(GetPropertyFurnitureQuery)
export class GetPropertyFurnitureHandler
  implements IQueryHandler<GetPropertyFurnitureQuery, PropertyFurnitureItem[]>
{
  constructor(
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
  ) {}

  async execute(query: GetPropertyFurnitureQuery): Promise<PropertyFurnitureItem[]> {
    return this.furnitureItemRepository.findByProperty(query.propertyId);
  }
}
