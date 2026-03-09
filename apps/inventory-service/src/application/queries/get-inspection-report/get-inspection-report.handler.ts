import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, BadRequestException } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { GetInspectionReportQuery } from './get-inspection-report.query';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  FurnitureAssessmentWithRefs,
} from '../../../domain/repositories';
import { InspectionId, PropertyId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { InspectionStatus } from '@inventory-poc/shared-kernel';
import { DRIZZLE_DB } from '../../../infrastructure/persistence/drizzle/drizzle.module';
import * as schema from '../../../infrastructure/persistence/drizzle/schema';

export interface InspectionReportElementPhotoDto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface InspectionReportElementDto {
  id: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
  photos: InspectionReportElementPhotoDto[];
}

export interface InspectionReportElementsByNatureDto {
  natureCode: string;
  natureLabel: string;
  elements: InspectionReportElementDto[];
}

export interface InspectionReportPhoto360Dto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface InspectionReportFurnitureItemDto {
  furnitureItemId: string;
  label: string;
  categoryLabel: string;
  expectedQuantity: number;
  observedQuantity: number;
  condition: string;
  comment: string | null;
}

export interface InspectionReportRoomDto {
  id: string;
  name: string;
  orderIndex: number;
  enrichedConsolidationText: string | null;
  photos360: InspectionReportPhoto360Dto[];
  elementsByNature: InspectionReportElementsByNatureDto[];
  furnitureItems?: InspectionReportFurnitureItemDto[];
}

export interface InspectionReportDto {
  inspectionId: string;
  propertyAddress: string;
  inspectionType: string;
  inspectionDate: Date | null;
  globalSummary: string | null;
  rooms: InspectionReportRoomDto[];
}

@QueryHandler(GetInspectionReportQuery)
export class GetInspectionReportHandler
  implements IQueryHandler<GetInspectionReportQuery, InspectionReportDto>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async execute(query: GetInspectionReportQuery): Promise<InspectionReportDto> {
    const inspectionId = InspectionId.fromString(query.inspectionId);

    // Load inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(query.inspectionId);
    }

    // Only allow report for COMPLETED or SIGNED inspections
    if (
      inspection.status !== InspectionStatus.COMPLETED &&
      inspection.status !== InspectionStatus.SIGNED
    ) {
      throw new BadRequestException(
        `Inspection report is only available for COMPLETED or SIGNED inspections. Current status: ${inspection.status}`,
      );
    }

    // Load property for address
    const property = await this.propertyRepository.findById(
      PropertyId.fromString(inspection.propertyId.value),
    );
    const propertyAddress = property ? property.address.format() : inspection.propertyId.value;

    // Load all elements for this inspection
    const allElements = await this.elementRepository.findByInspectionId(inspectionId.value);

    // Load reference data
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();

    const natureMap = new Map(natures.map((n) => [n.id, n]));

    // Load all element photos for this inspection's elements
    const elementIds = allElements.map((e) => e.id.value);
    const photosByElement = new Map<string, InspectionReportElementPhotoDto[]>();
    if (elementIds.length > 0) {
      const allPhotos = await this.db
        .select()
        .from(schema.elementPhotos)
        .where(
          elementIds.length === 1
            ? eq(schema.elementPhotos.elementId, elementIds[0])
            : sql`${schema.elementPhotos.elementId} IN (${sql.join(
                elementIds.map((id) => sql`${id}`),
                sql`, `,
              )})`,
        );

      for (const photo of allPhotos) {
        const list = photosByElement.get(photo.elementId) ?? [];
        list.push({
          id: photo.id,
          storageUrl: photo.storageUrl,
          thumbnailUrl: photo.thumbnailUrl,
        });
        photosByElement.set(photo.elementId, list);
      }
    }

    // Load furniture assessments if property is furnished
    const assessmentsByRoom = new Map<string, FurnitureAssessmentWithRefs[]>();
    if (property?.isFurnished) {
      const sortedRoomValues = Array.from(inspection.rooms.values());
      for (const room of sortedRoomValues) {
        const assessments = await this.furnitureItemRepository.findAssessments(
          query.inspectionId,
          room.id.value,
        );
        if (assessments.length > 0) {
          assessmentsByRoom.set(room.id.value, assessments);
        }
      }
    }

    // Build rooms sorted by orderIndex
    const sortedRooms = Array.from(inspection.rooms.values()).sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );

    const rooms: InspectionReportRoomDto[] = sortedRooms.map((room) => {
      const photos360: InspectionReportPhoto360Dto[] = Array.from(room.photos360.entries()).map(
        ([id, metadata]) => ({
          id,
          storageUrl: metadata.storageUrl,
          thumbnailUrl: metadata.thumbnailUrl,
        }),
      );

      // Filter elements for this room
      const roomElements = allElements.filter((e) => e.roomId === room.id.value);

      // Group elements by nature
      const byNatureMap = new Map<string, { natureCode: string; natureLabel: string; elements: InspectionReportElementDto[] }>();

      for (const element of roomElements) {
        const nature = natureMap.get(element.natureId);
        const natureId = element.natureId;
        const natureCode = nature?.code ?? '';
        const natureLabel = nature?.label ?? element.natureId;

        const typesForNature = typesGrouped.get(natureId) ?? [];
        const type = typesForNature.find((t) => t.id === element.typeId);
        const typeCode = type?.code ?? '';
        const typeLabel = type?.label ?? element.typeId;

        if (!byNatureMap.has(natureId)) {
          byNatureMap.set(natureId, { natureCode, natureLabel, elements: [] });
        }

        byNatureMap.get(natureId)!.elements.push({
          id: element.id.value,
          typeCode,
          typeLabel,
          condition: element.condition,
          description: element.description,
          photos: photosByElement.get(element.id.value) ?? [],
        });
      }

      // Sort natures by their display order (preserve map insertion order from sorted natures)
      const elementsByNature: InspectionReportElementsByNatureDto[] = [];
      for (const nature of natures) {
        const group = byNatureMap.get(nature.id);
        if (group) {
          elementsByNature.push(group);
        }
      }

      // Build furniture items for this room
      const roomAssessments = assessmentsByRoom.get(room.id.value);
      const furnitureItems: InspectionReportFurnitureItemDto[] | undefined = roomAssessments?.map(
        (a) => ({
          furnitureItemId: a.furnitureItemId,
          label: a.itemLabel || '',
          categoryLabel: a.categoryLabel,
          expectedQuantity: a.expectedQuantity,
          observedQuantity: a.observedQuantity,
          condition: a.condition,
          comment: a.comment,
        }),
      );

      return {
        id: room.id.value,
        name: room.name,
        orderIndex: room.orderIndex,
        enrichedConsolidationText: room.enrichedConsolidationText ?? room.consolidationText,
        photos360,
        elementsByNature,
        furnitureItems: furnitureItems && furnitureItems.length > 0 ? furnitureItems : undefined,
      };
    });

    return {
      inspectionId: query.inspectionId,
      propertyAddress,
      inspectionType: inspection.type,
      inspectionDate: inspection.scheduledDate,
      globalSummary: inspection.globalSummary,
      rooms,
    };
  }
}
