import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { FinalizeRoomCommand } from './finalize-room.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IRoomDescriptionRepository,
  ROOM_DESCRIPTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus } from '../../../domain/value-objects';
import {
  ILlmAgentService,
  LLM_AGENT_SERVICE,
  AgentContext,
  ElementCandidate,
} from '../../../infrastructure/services/llm-agent/llm-agent.interface';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface FinalizeRoomExistingElement {
  id: string;
  natureCode: string;
  natureLabel: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
}

export interface FinalizeRoomResult {
  consolidationText: string;
  candidates: ElementCandidate[];
  existingElements: FinalizeRoomExistingElement[];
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
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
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

    if (room.status !== RoomStatus.OPEN && room.status !== RoomStatus.AI_PROCESSING) {
      throw new ValidationException(
        `Cannot finalize room: expected status OPEN or AI_PROCESSING, got ${room.status}`,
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

    // 4. Load available element natures/types for agent context
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();

    const availableNatures = natures.map((nature) => {
      const types = typesGrouped.get(nature.id) ?? [];
      return {
        code: nature.code,
        label: nature.label,
        types: types.map((t) => ({ code: t.code, label: t.label })),
      };
    });

    // 5. Load existing manually-created elements for conflict detection
    const existingElements = await this.elementRepository.findByInspectionAndRoom(
      command.inspectionId,
      command.roomId,
    );

    const natureMap = new Map(natures.map((n) => [n.id, n]));
    const existingElementDtos: FinalizeRoomExistingElement[] = existingElements.map((element) => {
      const nature = natureMap.get(element.natureId);
      const typesForNature = typesGrouped.get(element.natureId) ?? [];
      const type = typesForNature.find((t) => t.id === element.typeId);
      return {
        id: element.id.value,
        natureCode: nature?.code ?? '',
        natureLabel: nature?.label ?? '',
        typeCode: type?.code ?? '',
        typeLabel: type?.label ?? '',
        condition: element.condition,
        description: element.description,
      };
    });

    // 6. Run AI consolidation in DRY-RUN mode (no elements persisted)
    try {
      const concatenatedTranscriptions = roomDescriptions
        .map((d, idx) => `[Segment ${idx + 1}]\n${d.rawTranscription}`)
        .join('\n\n');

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
        availableNatures,
      };

      const agentResult = await this.llmAgentService.consolidateRoomDryRun(
        concatenatedTranscriptions,
        agentContext,
      );

      this.logger.log(
        `Room dry-run consolidation completed via ${agentResult.provider}` +
          (agentResult.tokensUsed ? ` (${agentResult.tokensUsed} tokens)` : '') +
          `, ${agentResult.elementCandidates?.length ?? 0} candidate(s)`,
      );

      const consolidationText = agentResult.reformulatedText || concatenatedTranscriptions;

      return {
        consolidationText,
        candidates: agentResult.elementCandidates ?? [],
        existingElements: existingElementDtos,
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
