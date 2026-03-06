import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { CompleteInspectionCommand } from './complete-inspection.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InventoryInspection } from '../../../domain/aggregates';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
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
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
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

    // Load all attention points for this inspection via property
    const allAttentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );
    const inspectionPoints = allAttentionPoints.filter(
      (p) => p.inspectionId === inspectionId.value,
    );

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

      const roomPoints = inspectionPoints.filter((p) => p.roomName === room.name);
      if (roomPoints.length > 0) {
        lines.push(`Attention points (${roomPoints.length}):`);
        for (const point of roomPoints) {
          lines.push(
            `- [${point.category}] ${point.currentDescription} (status: ${point.currentStatus})`,
          );
        }
      }

      lines.push('');
    }

    return lines.join('\n');
  }
}
