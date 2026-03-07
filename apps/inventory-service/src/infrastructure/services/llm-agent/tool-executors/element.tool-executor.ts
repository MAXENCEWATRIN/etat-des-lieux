import { Injectable, Inject, Logger } from '@nestjs/common';
import {
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../../domain/repositories';
import { Element } from '../../../../domain/entities';
import { ElementCondition } from '../../../../domain/value-objects';

export interface CreateElementResult {
  elementId: string;
  roomName: string;
  natureCode: string;
  typeCode: string;
  condition: string;
  description: string;
}

interface ElementToolContext {
  inspectionId: string;
  roomId: string;
  rooms: Array<{ id: string; name: string }>;
}

@Injectable()
export class ElementToolExecutor {
  private readonly logger = new Logger(ElementToolExecutor.name);

  constructor(
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
  ) {}

  async createElement(
    roomName: string,
    natureCode: string,
    condition: ElementCondition,
    description: string,
    context: ElementToolContext,
    typeCode?: string,
  ): Promise<CreateElementResult> {
    // Resolve room from context
    const room = context.rooms.find(
      (r) => r.name.toLowerCase() === roomName.toLowerCase(),
    );
    const resolvedRoomId = room?.id ?? context.roomId;

    // Resolve nature by code
    const nature = await this.elementReferenceRepository.findNatureByCode(natureCode);
    if (!nature) {
      // Fallback: try to find nature with code 'AUTRE'
      const fallbackNature = await this.elementReferenceRepository.findNatureByCode('AUTRE');
      if (!fallbackNature) {
        throw new Error(`Nature not found for code "${natureCode}" and fallback AUTRE not available`);
      }
      this.logger.warn(
        `Nature code "${natureCode}" not found, falling back to AUTRE (${fallbackNature.id})`,
      );

      // Resolve type NON_CLASSE within AUTRE
      const fallbackType = await this.elementReferenceRepository.findTypeByNatureAndCode(
        fallbackNature.id,
        'NON_CLASSE',
      );
      if (!fallbackType) {
        const types = await this.elementReferenceRepository.findTypesByNatureId(fallbackNature.id);
        if (types.length === 0) {
          throw new Error(`No types found for nature AUTRE`);
        }
        return this.saveElement(
          context.inspectionId,
          resolvedRoomId,
          fallbackNature.id,
          types[0].id,
          condition,
          description,
          roomName,
          fallbackNature.code,
          types[0].code,
        );
      }

      return this.saveElement(
        context.inspectionId,
        resolvedRoomId,
        fallbackNature.id,
        fallbackType.id,
        condition,
        description,
        roomName,
        fallbackNature.code,
        fallbackType.code,
      );
    }

    // Resolve type
    let resolvedTypeId: string;
    let resolvedTypeCode: string;

    if (typeCode) {
      const type = await this.elementReferenceRepository.findTypeByNatureAndCode(
        nature.id,
        typeCode,
      );
      if (type) {
        resolvedTypeId = type.id;
        resolvedTypeCode = type.code;
      } else {
        this.logger.warn(
          `Type code "${typeCode}" not found for nature "${natureCode}", using first available type`,
        );
        const types = await this.elementReferenceRepository.findTypesByNatureId(nature.id);
        if (types.length === 0) {
          throw new Error(`No types found for nature "${natureCode}"`);
        }
        resolvedTypeId = types[0].id;
        resolvedTypeCode = types[0].code;
      }
    } else {
      const types = await this.elementReferenceRepository.findTypesByNatureId(nature.id);
      if (types.length === 0) {
        throw new Error(`No types found for nature "${natureCode}"`);
      }
      resolvedTypeId = types[0].id;
      resolvedTypeCode = types[0].code;
    }

    return this.saveElement(
      context.inspectionId,
      resolvedRoomId,
      nature.id,
      resolvedTypeId,
      condition,
      description,
      roomName,
      nature.code,
      resolvedTypeCode,
    );
  }

  private async saveElement(
    inspectionId: string,
    roomId: string,
    natureId: string,
    typeId: string,
    condition: ElementCondition,
    description: string,
    roomName: string,
    natureCode: string,
    typeCode: string,
  ): Promise<CreateElementResult> {
    const element = Element.create({
      inspectionId,
      roomId,
      natureId,
      typeId,
      condition,
      description,
    });

    await this.elementRepository.save(element);

    this.logger.debug(
      `Element created: ${element.id.value} [${natureCode}/${typeCode}] condition=${condition} in room "${roomName}"`,
    );

    return {
      elementId: element.id.value,
      roomName,
      natureCode,
      typeCode,
      condition: element.condition,
      description: element.description,
    };
  }
}
