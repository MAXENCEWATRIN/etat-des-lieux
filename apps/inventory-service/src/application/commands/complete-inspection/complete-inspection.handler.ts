import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CompleteInspectionCommand } from './complete-inspection.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InventoryInspection } from '../../../domain/aggregates';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { Element } from '../../../domain/entities';
import {
  ITextReformulationService,
  TEXT_REFORMULATION_SERVICE,
} from '../../../infrastructure/services/text-reformulation';

@CommandHandler(CompleteInspectionCommand)
export class CompleteInspectionHandler
  implements ICommandHandler<CompleteInspectionCommand, void>
{
  private readonly logger = new Logger(CompleteInspectionHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
    @Inject(TEXT_REFORMULATION_SERVICE)
    private readonly textReformulationService: ITextReformulationService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CompleteInspectionCommand): Promise<void> {
    const inspectionId = InspectionId.fromString(command.inspectionId);

    // Retrieve inspection
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    // Generate global AI summary before completing (non-blocking on failure)
    try {
      const summaryContext = await this.buildGlobalSummaryContext(inspection, inspectionId);
      const result = await this.textReformulationService.reformulate(summaryContext, {
        inspectionType: inspection.type,
      });
      inspection.setGlobalSummary(result.text);
      this.logger.log(
        `Global summary generated for inspection ${command.inspectionId} via ${result.provider}`,
      );
    } catch (err) {
      this.logger.warn(
        `Failed to generate global summary for inspection ${command.inspectionId}: ` +
          (err instanceof Error ? err.message : String(err)),
      );
    }

    // Complete via domain method (validates business rules)
    inspection.complete();

    // Persist
    await this.inspectionRepository.save(inspection);

    // Publish events
    inspection.domainEvents.forEach((event) => this.eventBus.publish(event));
  }

  private async buildGlobalSummaryContext(
    inspection: InventoryInspection,
    inspectionId: InspectionId,
  ): Promise<string> {
    // Sort rooms by orderIndex
    const sortedRooms = Array.from(inspection.rooms.values()).sort(
      (a, b) => a.orderIndex - b.orderIndex,
    );

    // Load all elements for this inspection
    const allElements = await this.elementRepository.findByInspectionId(inspectionId.value);

    // Load reference data for nature/type labels
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();

    const natureMap = new Map(natures.map((n) => [n.id, n]));

    const lines: string[] = [
      `Inspection type: ${inspection.type}`,
      `Number of rooms: ${sortedRooms.length}`,
      '',
    ];

    for (const room of sortedRooms) {
      const roomText = room.enrichedConsolidationText ?? room.consolidationText ?? '';
      lines.push(`## Room: ${room.name}`);
      if (roomText) {
        lines.push(roomText);
      } else {
        lines.push('No description available.');
      }

      const roomElements = allElements.filter((e) => e.roomId === room.id.value);

      if (roomElements.length > 0) {
        // Group elements by nature
        const elementsByNature = this.groupElementsByNature(roomElements, natureMap);

        for (const [natureLabel, elements] of elementsByNature.entries()) {
          lines.push(`  [${natureLabel}]`);
          for (const element of elements) {
            const typesForNature = typesGrouped.get(element.natureId) ?? [];
            const type = typesForNature.find((t) => t.id === element.typeId);
            const typeLabel = type?.label ?? element.typeId;
            lines.push(`  - ${typeLabel} : ${element.condition} - ${element.description}`);
          }
        }
      }

      lines.push('');
    }

    return lines.join('\n');
  }

  private groupElementsByNature(
    elements: Element[],
    natureMap: Map<string, { id: string; code: string; label: string; displayOrder: number }>,
  ): Map<string, Element[]> {
    const grouped = new Map<string, Element[]>();

    for (const element of elements) {
      const nature = natureMap.get(element.natureId);
      const natureLabel = nature?.label ?? element.natureId;
      const existing = grouped.get(natureLabel) ?? [];
      existing.push(element);
      grouped.set(natureLabel, existing);
    }

    return grouped;
  }
}
