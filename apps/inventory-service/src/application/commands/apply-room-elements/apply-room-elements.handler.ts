import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { ApplyRoomElementsCommand, ApplyElementAction } from './apply-room-elements.command';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId, RoomId, ElementId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { RoomStatus, ElementCondition } from '../../../domain/value-objects';
import { Element } from '../../../domain/entities';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';

export interface ApplyRoomElementsResult {
  createdCount: number;
  updatedCount: number;
  deletedCount: number;
}

@CommandHandler(ApplyRoomElementsCommand)
export class ApplyRoomElementsHandler
  implements ICommandHandler<ApplyRoomElementsCommand, ApplyRoomElementsResult>
{
  private readonly logger = new Logger(ApplyRoomElementsHandler.name);

  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
  ) {}

  async execute(command: ApplyRoomElementsCommand): Promise<ApplyRoomElementsResult> {
    const inspectionId = InspectionId.fromString(command.inspectionId);
    const roomId = RoomId.fromString(command.roomId);

    // 1. Load and validate inspection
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

    if (room.status !== RoomStatus.AI_PROCESSING) {
      throw new ValidationException(
        `Cannot apply elements: expected status AI_PROCESSING, got ${room.status}`,
      );
    }

    // 2. Process each element action
    let createdCount = 0;
    let updatedCount = 0;
    let deletedCount = 0;

    for (const action of command.elements) {
      switch (action.action) {
        case 'create':
          await this.handleCreate(action, command.inspectionId, command.roomId);
          createdCount++;
          break;
        case 'update':
          await this.handleUpdate(action);
          updatedCount++;
          break;
        case 'delete':
          await this.handleDelete(action);
          deletedCount++;
          break;
      }
    }

    // 3. Complete finalization: transition to REVIEWED with consolidation text
    inspection.completeRoomFinalization(roomId, command.consolidationText);
    await this.inspectionRepository.save(inspection);

    this.logger.log(
      `Room ${command.roomId} elements applied: ${createdCount} created, ${updatedCount} updated, ${deletedCount} deleted`,
    );

    return { createdCount, updatedCount, deletedCount };
  }

  private async handleCreate(
    action: ApplyElementAction,
    inspectionId: string,
    roomId: string,
  ): Promise<void> {
    if (!action.natureCode || !action.description) {
      throw new ValidationException('natureCode and description are required for create action');
    }

    // Resolve nature (fallback to AUTRE if unknown)
    let nature = await this.elementReferenceRepository.findNatureByCode(action.natureCode);
    if (!nature) {
      this.logger.warn(
        `Nature code "${action.natureCode}" not found, falling back to AUTRE`,
      );
      nature = await this.elementReferenceRepository.findNatureByCode('AUTRE');
      if (!nature) {
        throw new ValidationException(`Nature not found: ${action.natureCode} (and fallback AUTRE not available)`);
      }
    }

    // Resolve type
    let typeId: string;
    if (action.typeCode) {
      const type = await this.elementReferenceRepository.findTypeByNatureAndCode(
        nature.id,
        action.typeCode,
      );
      if (type) {
        typeId = type.id;
      } else {
        const types = await this.elementReferenceRepository.findTypesByNatureId(nature.id);
        typeId = types[0]?.id;
        if (!typeId) throw new ValidationException(`No types found for nature ${nature.code}`);
      }
    } else {
      const types = await this.elementReferenceRepository.findTypesByNatureId(nature.id);
      typeId = types[0]?.id;
      if (!typeId) throw new ValidationException(`No types found for nature ${nature.code}`);
    }

    const element = Element.create({
      inspectionId,
      roomId,
      natureId: nature.id,
      typeId,
      condition: (action.condition as ElementCondition) ?? ElementCondition.NON_VERIFIE,
      description: action.description,
    });

    await this.elementRepository.save(element);
  }

  private async handleUpdate(action: ApplyElementAction): Promise<void> {
    if (!action.elementId) {
      throw new ValidationException('elementId is required for update action');
    }

    const elementId = ElementId.fromString(action.elementId);
    const element = await this.elementRepository.findById(elementId);
    if (!element) {
      this.logger.warn(`Element ${action.elementId} not found for update, skipping`);
      return;
    }

    if (action.natureCode) {
      const nature = await this.elementReferenceRepository.findNatureByCode(action.natureCode);
      if (nature) {
        let typeId: string | undefined;
        if (action.typeCode) {
          const type = await this.elementReferenceRepository.findTypeByNatureAndCode(nature.id, action.typeCode);
          typeId = type?.id;
        }
        if (!typeId) {
          const types = await this.elementReferenceRepository.findTypesByNatureId(nature.id);
          typeId = types[0]?.id;
        }
        if (typeId) {
          element.updateNatureAndType(nature.id, typeId);
        }
      }
    }

    if (action.condition) {
      element.updateCondition(action.condition as ElementCondition);
    }
    if (action.description) {
      element.updateDescription(action.description);
    }

    await this.elementRepository.save(element);
  }

  private async handleDelete(action: ApplyElementAction): Promise<void> {
    if (!action.elementId) {
      throw new ValidationException('elementId is required for delete action');
    }

    const elementId = ElementId.fromString(action.elementId);
    await this.elementRepository.delete(elementId);
  }
}
