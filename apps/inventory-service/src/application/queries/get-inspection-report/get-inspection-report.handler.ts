import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, BadRequestException } from '@nestjs/common';
import { GetInspectionReportQuery } from './get-inspection-report.query';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, PropertyId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { InspectionStatus, PointCategory, PointStatus } from '@inventory-poc/shared-kernel';

export interface InspectionReportAttentionPointDto {
  id: string;
  category: PointCategory;
  description: string;
  status: PointStatus;
}

export interface InspectionReportPhoto360Dto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface InspectionReportRoomDto {
  id: string;
  name: string;
  orderIndex: number;
  enrichedConsolidationText: string | null;
  photos360: InspectionReportPhoto360Dto[];
  attentionPoints: InspectionReportAttentionPointDto[];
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
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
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

    // Load all attention points for this inspection
    const allAttentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );
    const inspectionPoints = allAttentionPoints.filter(
      (p) => p.inspectionId === inspectionId.value,
    );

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

      const attentionPoints: InspectionReportAttentionPointDto[] = inspectionPoints
        .filter((p) => p.roomName === room.name)
        .map((p) => ({
          id: p.id.value,
          category: p.category,
          description: p.currentDescription,
          status: p.currentStatus,
        }));

      return {
        id: room.id.value,
        name: room.name,
        orderIndex: room.orderIndex,
        enrichedConsolidationText: room.enrichedConsolidationText ?? room.consolidationText,
        photos360,
        attentionPoints,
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
