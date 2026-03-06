import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FinalizeRoomCommand } from './finalize-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import {
  ILlmAgentService,
  LLM_AGENT_SERVICE,
  AgentContext,
} from '../../../infrastructure/services/llm-agent/llm-agent.interface';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface FinalizeRoomAttentionPointResult {
  attentionPointId: string;
  roomName: string;
  category: string;
  description: string;
}

export interface FinalizeRoomResult {
  consolidationText: string;
  attentionPoints: FinalizeRoomAttentionPointResult[];
}

@CommandHandler(FinalizeRoomCommand)
export class FinalizeRoomHandler
  implements ICommandHandler<FinalizeRoomCommand, FinalizeRoomResult>
{
  private readonly logger = new Logger(FinalizeRoomHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ROOM_DESCRIPTION_REPOSITORY)
    private readonly roomDescriptionRepository: IRoomDescriptionRepository,
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
    @Inject(LLM_AGENT_SERVICE)
    private readonly llmAgentService: ILlmAgentService,
  ) {}

  async execute(command: FinalizeRoomCommand): Promise<FinalizeRoomResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    // 1. Load inspection and validate room status
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(command.inspectionId);
    }

    const room = inspection.getRoom(roomId);
    if (!room) {
      throw new ValidationException(`Room ${command.roomId} not found in inspection ${command.inspectionId}`);
    }

    if (room.status !== RoomStatus.OPEN) {
      throw new ValidationException(
        `Cannot finalize room: expected status OPEN, got ${room.status}`,
      );
    }

    // 2. Verify at least one RoomDescription exists for this inspection + room
    const allDescriptions = await this.roomDescriptionRepository.findByInspectionId(inspectionId);
    const roomDescriptions = allDescriptions
      .filter((d) => d.roomId.value === command.roomId)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    if (roomDescriptions.length === 0) {
      throw new ValidationException(
        `Cannot finalize room ${command.roomId}: no audio segments recorded yet`,
      );
    }

    // 3. Transition room to AI_PROCESSING and persist
    inspection.finalizeRoom(roomId);
    await this.inspectionRepository.save(inspection);

    this.logger.log(
      `Room ${command.roomId} transitioned to AI_PROCESSING (${roomDescriptions.length} audio segment(s))`,
    );

    // 4. Load historical attention points for context
    const allAttentionPoints = await this.attentionPointRepository.findByPropertyId(
      inspection.propertyId,
    );
    const historicalPoints = allAttentionPoints.filter(
      (p) => p.roomName === room.name && p.inspectionId !== command.inspectionId,
    );

    // 5. Run AI consolidation
    try {
      const concatenatedTranscriptions = roomDescriptions
        .map((d, idx) => `[Segment ${idx + 1}]\n${d.rawTranscription}`)
        .join('\n\n');

      const historicalContext = buildHistoricalContext(historicalPoints.map((p) => ({
        category: p.category,
        description: p.currentDescription,
        status: p.currentStatus,
      })));

      const userText = historicalContext
        ? `${historicalContext}\n\n--- TRANSCRIPTIONS ACTUELLES ---\n${concatenatedTranscriptions}`
        : concatenatedTranscriptions;

      const existingRooms = Array.from(inspection.rooms.values()).map((r) => ({
        id: r.id.value,
        name: r.name,
      }));

      const agentContext: AgentContext = {
        inspectionId: command.inspectionId,
        propertyId: inspection.propertyId.value,
        roomId: command.roomId,
        roomName: room.name,
        existingRooms,
      };

      const agentResult = await this.llmAgentService.consolidateRoom(userText, agentContext);

      this.logger.log(
        `Room consolidation completed via ${agentResult.provider}` +
          (agentResult.tokensUsed ? ` (${agentResult.tokensUsed} tokens)` : '') +
          `, ${agentResult.toolCalls.length} attention point(s) created`,
      );

      const consolidationText = agentResult.reformulatedText || concatenatedTranscriptions;

      // 6. Complete finalization on aggregate
      inspection.completeRoomFinalization(roomId, consolidationText);
      await this.inspectionRepository.save(inspection);

      // 7. Extract created attention points from tool call results
      const createdAttentionPoints = agentResult.toolCalls
        .filter((tc) => tc.toolName === 'create_attention_point')
        .map((tc) => tc.result as FinalizeRoomAttentionPointResult)
        .filter((r) => r && r.attentionPointId);

      return {
        consolidationText,
        attentionPoints: createdAttentionPoints,
      };
    } catch (aiError) {
      // Rollback: reset room to OPEN
      this.logger.error(
        `AI consolidation failed for room ${command.roomId}, rolling back to OPEN: ` +
          (aiError instanceof Error ? aiError.message : String(aiError)),
      );

      try {
        inspection.resetRoomToOpen(roomId);
        await this.inspectionRepository.save(inspection);
      } catch (rollbackError) {
        this.logger.error(
          `Failed to rollback room ${command.roomId} to OPEN: ` +
            (rollbackError instanceof Error ? rollbackError.message : String(rollbackError)),
        );
      }

      throw aiError;
    }
  }
}

function buildHistoricalContext(
  historicalPoints: Array<{ category: string; description: string; status: string }>,
): string {
  if (historicalPoints.length === 0) {
    return '';
  }

  const lines = historicalPoints.map(
    (p) => `  - [${p.category}] ${p.description} (statut: ${p.status})`,
  );

  return (
    `--- HISTORIQUE DES POINTS D'ATTENTION POUR CETTE PIECE (inspections precedentes) ---\n` +
    lines.join('\n') +
    `\n\nPrends en compte cet historique pour contextualiser les observations actuelles.`
  );
}
