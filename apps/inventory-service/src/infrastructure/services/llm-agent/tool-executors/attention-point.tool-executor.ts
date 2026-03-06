import { Injectable, Inject, Logger } from '@nestjs/common';
import {
  IAttentionPointRepository,
  ATTENTION_POINT_REPOSITORY,
} from '../../../../domain/repositories';
import { PropertyId } from '../../../../domain/identifiers';
import { AttentionPoint } from '../../../../domain/entities';
import { PointCategory } from '@inventory-poc/shared-kernel';

export interface CreateAttentionPointResult {
  attentionPointId: string;
  roomName: string;
  category: string;
  description: string;
}

@Injectable()
export class AttentionPointToolExecutor {
  private readonly logger = new Logger(AttentionPointToolExecutor.name);

  constructor(
    @Inject(ATTENTION_POINT_REPOSITORY)
    private readonly attentionPointRepository: IAttentionPointRepository,
  ) {}

  async createAttentionPoint(
    propertyId: string,
    roomName: string,
    category: PointCategory,
    description: string,
    inspectionId?: string,
  ): Promise<CreateAttentionPointResult> {
    const propId = PropertyId.fromString(propertyId);
    const attentionPoint = AttentionPoint.create(
      propId,
      roomName,
      category,
      description,
      inspectionId ?? null,
    );

    await this.attentionPointRepository.save(attentionPoint);

    this.logger.debug(
      `AttentionPoint created: ${attentionPoint.id.value} (${category}) in room "${roomName}"` +
        (inspectionId ? ` for inspection ${inspectionId}` : ''),
    );

    return {
      attentionPointId: attentionPoint.id.value,
      roomName: attentionPoint.roomName,
      category: attentionPoint.category,
      description: attentionPoint.currentDescription,
    };
  }
}
