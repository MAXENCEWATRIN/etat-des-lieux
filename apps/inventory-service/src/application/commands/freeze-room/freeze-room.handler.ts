import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FreezeRoomCommand } from './freeze-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import {
  ITextReformulationService,
  TEXT_REFORMULATION_SERVICE,
} from '../../../infrastructure/services/text-reformulation/text-reformulation.interface';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface FreezeRoomResult {
  enrichedConsolidationText: string;
}

@CommandHandler(FreezeRoomCommand)
export class FreezeRoomHandler
  implements ICommandHandler<FreezeRoomCommand, FreezeRoomResult>
{
  private readonly logger = new Logger(FreezeRoomHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
    @Inject(TEXT_REFORMULATION_SERVICE)
    private readonly textReformulationService: ITextReformulationService,
  ) {}

  async execute(command: FreezeRoomCommand): Promise<FreezeRoomResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    // 1. Load inspection and validate room status
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${command.roomId} not found in inspection ${command.inspectionId}`,
      );
    }

    if (room.status !== RoomStatus.REVIEWED) {
      throw new ValidationException(
        `Cannot freeze room: expected status REVIEWED, got ${room.status}`,
      );
    }

    const consolidationText = room.consolidationText;
    if (!consolidationText) {
      throw new ValidationException(
        `Cannot freeze room ${command.roomId}: no consolidation text available`,
      );
    }

    // 2. Load current attention points for this inspection + room
    const allAttentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );
    const currentAttentionPoints = allAttentionPoints.filter(
      (p) => p.inspectionId === command.inspectionId && p.roomName === room.name,
    );

    // 3. Enrich consolidation text using LLM (simple reformulation, not agentic)
    let enrichedConsolidationText = consolidationText;

    try {
      if (currentAttentionPoints.length > 0) {
        const attentionPointsSummary = currentAttentionPoints
          .map((p) => `  - [${p.category}] ${p.currentDescription} (statut: ${p.currentStatus})`)
          .join('\n');

        const enrichmentPrompt =
          `Texte de synthese original :\n${consolidationText}\n\n` +
          `Points d'attention identifies par l'agent :\n${attentionPointsSummary}\n\n` +
          `Enrichis la synthese originale en integrant naturellement les points d'attention identifies. ` +
          `Conserve le style factuel et professionnel. ` +
          `Ne duplique pas les informations deja presentes dans la synthese.`;

        const reformulationResult = await this.textReformulationService.reformulate(
          enrichmentPrompt,
          {
            roomName: room.name,
            category: 'ROOM_CONSOLIDATION',
          },
        );

        enrichedConsolidationText = reformulationResult.text;

        this.logger.log(
          `Room ${command.roomId} consolidation enriched via ${reformulationResult.provider}` +
            (reformulationResult.tokensUsed
              ? ` (${reformulationResult.tokensUsed} tokens)`
              : ''),
        );
      } else {
        this.logger.log(
          `Room ${command.roomId} has no attention points; freezing with original consolidation text`,
        );
      }
    } catch (enrichmentError) {
      // Non-blocking: freeze with original text if enrichment fails
      this.logger.warn(
        `LLM enrichment failed for room ${command.roomId}, freezing with original consolidation text: ` +
          (enrichmentError instanceof Error ? enrichmentError.message : String(enrichmentError)),
      );
      enrichedConsolidationText = consolidationText;
    }

    // 4. Freeze the room on the aggregate
    inspection.freezeRoom(roomId, enrichedConsolidationText);
    await this.inspectionRepository.save(inspection);

    this.logger.log(`Room ${command.roomId} frozen successfully`);

    return { enrichedConsolidationText };
  }
}
