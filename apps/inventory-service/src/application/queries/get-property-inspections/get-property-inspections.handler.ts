import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetPropertyInspectionsQuery } from './get-property-inspections.query';
import { PropertyInspectionDto } from '../../dtos';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { PropertyId } from '../../../domain/identifiers';
import { PropertyNotFoundException } from '../../../domain/exceptions';

@QueryHandler(GetPropertyInspectionsQuery)
export class GetPropertyInspectionsHandler
  implements IQueryHandler<GetPropertyInspectionsQuery, PropertyInspectionDto[]>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
  ) {}

  async execute(query: GetPropertyInspectionsQuery): Promise<PropertyInspectionDto[]> {
    const propertyId = PropertyId.fromString(query.propertyId);

    // Verify property exists
    const property = await this.propertyRepository.findById(propertyId);
    if (!property) {
      throw new PropertyNotFoundException(query.propertyId);
    }

    // Get all inspections for this property
    const inspections = await this.inspectionRepository.findByPropertyId(propertyId);

    return inspections.map((inspection) => ({
      id: inspection.id.value,
      propertyId: inspection.propertyId.value,
      type: inspection.type,
      status: inspection.status,
      scheduledDate: inspection.scheduledDate,
      agentId: inspection.agentId,
      roomCount: inspection.rooms.size,
      createdAt: inspection.createdAt,
      updatedAt: inspection.updatedAt,
    }));
  }
}
