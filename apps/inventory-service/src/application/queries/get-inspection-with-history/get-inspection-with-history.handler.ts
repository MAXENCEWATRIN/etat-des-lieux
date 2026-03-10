import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetInspectionWithHistoryQuery } from './get-inspection-with-history.query';
import {
  InspectionWithHistoryDto,
  RoomDto,
  Photo360Dto,
  ElementInspectionDto,
} from '../../dtos';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { Room } from '../../../domain/entities';
import { Photo360Metadata } from '../../../domain/value-objects';
import { Element } from '../../../domain/entities';

@QueryHandler(GetInspectionWithHistoryQuery)
export class GetInspectionWithHistoryHandler
  implements IQueryHandler<GetInspectionWithHistoryQuery, InspectionWithHistoryDto>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
  ) {}

  async execute(query: GetInspectionWithHistoryQuery): Promise<InspectionWithHistoryDto> {
    const inspectionId = InspectionId.fromString(query.inspectionId);

    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(query.inspectionId);
    }

    // Get elements for this inspection
    const elements = await this.elementRepository.findByInspectionId(inspectionId.value);

    // Load reference data for enrichment
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();
    const natureMap = new Map(natures.map((n) => [n.id, n]));

    // Map rooms
    const rooms: RoomDto[] = Array.from(inspection.rooms.values()).map((room) =>
      this.mapRoom(room),
    );

    // Map elements
    const elementDtos: ElementInspectionDto[] = elements.map((element) =>
      this.mapElement(element, natureMap, typesGrouped),
    );

    // Determine if rooms can be added:
    // only ENTRY inspections IN_PROGRESS that are the first ENTRY for this property
    let canAddRoom = false;
    if (inspection.type === 'ENTRY' && inspection.status === 'IN_PROGRESS') {
      const propertyInspections = await this.inspectionRepository.findByPropertyId(
        inspection.propertyId,
      );
      const entryInspections = propertyInspections
        .filter((i) => i.type === 'ENTRY')
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
      if (entryInspections.length > 0 && entryInspections[0].id.value === inspection.id.value) {
        canAddRoom = true;
      }
    }

    return {
      id: inspection.id.value,
      propertyId: inspection.propertyId.value,
      type: inspection.type,
      status: inspection.status,
      scheduledDate: inspection.scheduledDate,
      agentId: inspection.agentId,
      tenantId: inspection.tenantId,
      pdfUrl: inspection.pdfUrl,
      rooms: rooms.sort((a, b) => a.orderIndex - b.orderIndex),
      elements: elementDtos,
      createdAt: inspection.createdAt,
      updatedAt: inspection.updatedAt,
      canAddRoom,
    };
  }

  private mapRoom(room: Room): RoomDto {
    const photos: Photo360Dto[] = Array.from(room.photos360.entries()).map(
      ([id, metadata]) => this.mapPhoto(id, metadata),
    );

    return {
      id: room.id.value,
      name: room.name,
      orderIndex: room.orderIndex,
      status: room.status,
      photos360: photos,
      createdAt: room.createdAt,
    };
  }

  private mapPhoto(id: string, metadata: Photo360Metadata): Photo360Dto {
    return {
      id,
      storageUrl: metadata.storageUrl,
      thumbnailUrl: metadata.thumbnailUrl,
      capturedAt: metadata.capturedAt,
    };
  }

  private mapElement(
    element: Element,
    natureMap: Map<string, { id: string; code: string; label: string; displayOrder: number }>,
    typesGrouped: Map<string, Array<{ id: string; natureId: string; code: string; label: string; displayOrder: number }>>,
  ): ElementInspectionDto {
    const nature = natureMap.get(element.natureId);
    const typesForNature = typesGrouped.get(element.natureId) ?? [];
    const type = typesForNature.find((t) => t.id === element.typeId);

    return {
      id: element.id.value,
      inspectionId: element.inspectionId,
      roomId: element.roomId,
      natureCode: nature?.code ?? '',
      natureLabel: nature?.label ?? '',
      typeCode: type?.code ?? '',
      typeLabel: type?.label ?? '',
      condition: element.condition,
      description: element.description,
      createdAt: element.createdAt,
      updatedAt: element.updatedAt,
    };
  }
}
