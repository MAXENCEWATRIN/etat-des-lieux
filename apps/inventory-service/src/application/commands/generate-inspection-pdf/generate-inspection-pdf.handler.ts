import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { GenerateInspectionPdfCommand } from './generate-inspection-pdf.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IPropertyRepository,
  PROPERTY_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
  IFurnitureItemRepository,
  FURNITURE_ITEM_REPOSITORY,
  FurnitureAssessmentWithRefs,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import {
  IPdfService,
  PDF_SERVICE,
  InspectionPdfData,
  PdfRoomData,
  PdfNatureGroup,
  PdfElementData,
  PdfFurnitureItemData,
  AgencyInfo,
  TenantInfo,
} from '../../../infrastructure/services/pdf';
import { DRIZZLE_DB } from '../../../infrastructure/persistence/drizzle/drizzle.module';
import * as schema from '../../../infrastructure/persistence/drizzle/schema';

const CONDITION_LABELS: Record<string, string> = {
  BON: 'Bon état',
  USAGE: 'Usage normal',
  DEGRADE: 'Dégradé',
  HORS_SERVICE: 'Hors service',
  NON_VERIFIE: 'Non vérifié',
};

function getConditionLabel(condition: string): string {
  return CONDITION_LABELS[condition] ?? condition;
}

export interface GenerateInspectionPdfResult {
  pdfUrl: string;
  inspectionId: string;
}

@CommandHandler(GenerateInspectionPdfCommand)
export class GenerateInspectionPdfHandler
  implements ICommandHandler<GenerateInspectionPdfCommand, GenerateInspectionPdfResult>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(PROPERTY_REPOSITORY)
    private readonly propertyRepository: IPropertyRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
    @Inject(FURNITURE_ITEM_REPOSITORY)
    private readonly furnitureItemRepository: IFurnitureItemRepository,
    @Inject(PDF_SERVICE)
    private readonly pdfService: IPdfService,
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
    private readonly configService: ConfigService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: GenerateInspectionPdfCommand): Promise<GenerateInspectionPdfResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Load inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Load property
    const property = await this.propertyRepository.findById(inspection.propertyId);
    if (!property) {
      throw new NotFoundException(`Property ${inspection.propertyId.value} not found`);
    }

    // Load elements for this inspection
    const allElements = await this.elementRepository.findByInspectionId(inspectionId.value);

    // Load reference data
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();
    const natureMap = new Map(natures.map((n) => [n.id, n]));

    // Load element photos
    const elementIds = allElements.map((e) => e.id.value);
    const photosByElement = new Map<string, { storageUrl: string; thumbnailUrl: string | null }[]>();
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
          storageUrl: photo.storageUrl,
          thumbnailUrl: photo.thumbnailUrl,
        });
        photosByElement.set(photo.elementId, list);
      }
    }

    // Load furniture assessments if property is furnished
    const furnitureByRoom = new Map<string, FurnitureAssessmentWithRefs[]>();
    if (property.isFurnished) {
      for (const room of inspection.rooms.values()) {
        const assessments = await this.furnitureItemRepository.findAssessments(
          command.inspectionId,
          room.id.value,
        );
        if (assessments.length > 0) {
          furnitureByRoom.set(room.id.value, assessments);
        }
      }
    }

    // Build room data sorted by orderIndex
    const sortedRooms = Array.from(inspection.rooms.values()).sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );

    const rooms: PdfRoomData[] = sortedRooms.map((room) => {
      const roomElements = allElements.filter((e) => e.roomId === room.id.value);

      // Group by nature
      const byNatureMap = new Map<
        string,
        { natureLabel: string; elements: PdfElementData[] }
      >();

      for (const element of roomElements) {
        const nature = natureMap.get(element.natureId);
        const natureId = element.natureId;
        const natureLabel = nature?.label ?? element.natureId;

        const typesForNature = typesGrouped.get(natureId) ?? [];
        const type = typesForNature.find((t) => t.id === element.typeId);
        const typeLabel = type?.label ?? element.typeId;

        if (!byNatureMap.has(natureId)) {
          byNatureMap.set(natureId, { natureLabel, elements: [] });
        }

        byNatureMap.get(natureId)!.elements.push({
          typeLabel,
          condition: element.condition,
          conditionLabel: getConditionLabel(element.condition),
          description: element.description,
          photos: photosByElement.get(element.id.value) ?? [],
        });
      }

      // Sort natures by display order
      const elementsByNature: PdfNatureGroup[] = [];
      for (const nature of natures) {
        const group = byNatureMap.get(nature.id);
        if (group) {
          elementsByNature.push({
            natureLabel: group.natureLabel,
            elements: group.elements,
          });
        }
      }

      // Map furniture assessments for this room
      const roomFurnitureAssessments = furnitureByRoom.get(room.id.value);
      const furnitureItems: PdfFurnitureItemData[] | undefined = roomFurnitureAssessments?.map(
        (a) => ({
          label: a.itemLabel || '',
          categoryLabel: a.categoryLabel,
          expectedQuantity: a.expectedQuantity,
          observedQuantity: a.observedQuantity,
          condition: a.condition,
          comment: a.comment,
        }),
      );

      return {
        name: room.name,
        orderIndex: room.orderIndex,
        aiSummary: room.enrichedConsolidationText ?? room.consolidationText,
        elementsByNature,
        furnitureItems: furnitureItems && furnitureItems.length > 0 ? furnitureItems : undefined,
      };
    });

    // Build agency info from env
    const agency: AgencyInfo = {
      name: this.configService.get<string>('AGENCY_NAME', 'Agence'),
      address: this.configService.get<string>('AGENCY_ADDRESS', ''),
      phone: this.configService.get<string>('AGENCY_PHONE', ''),
      email: this.configService.get<string>('AGENCY_EMAIL', ''),
    };

    // Build tenant info
    const tenant: TenantInfo | null =
      inspection.tenantFirstName || inspection.tenantLastName
        ? {
            firstName: inspection.tenantFirstName ?? '',
            lastName: inspection.tenantLastName ?? '',
          }
        : null;

    // Assemble PDF data
    const pdfData: InspectionPdfData = {
      inspectionId: command.inspectionId,
      inspectionType: inspection.type,
      scheduledDate: inspection.scheduledDate,
      globalSummary: inspection.globalSummary,
      propertyAddress: property.address.format(),
      propertyType: property.propertyType,
      surfaceM2: property.surfaceM2,
      ownerName: property.ownerName,
      buildingInfo: {
        floor: property.floor,
        apartmentNumber: property.apartmentNumber,
        digicode: property.digicode,
        buildingNumber: property.buildingNumber,
      },
      energyInfo: property.energyInfo,
      keySets: property.keySets,
      agency,
      tenant,
      rooms,
    };

    // Generate and upload PDF
    const storageKey = `inspections/${command.inspectionId}/report-${Date.now()}.pdf`;
    const pdfUrl = await this.pdfService.generateAndUpload(pdfData, storageKey);

    // Update inspection with PDF URL
    inspection.setPdfUrl(pdfUrl);
    await this.inspectionRepository.save(inspection);

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));

    return {
      pdfUrl,
      inspectionId: command.inspectionId,
    };
  }
}
