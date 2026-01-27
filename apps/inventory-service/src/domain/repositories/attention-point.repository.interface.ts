import { AttentionPointId, PropertyId } from '../identifiers';
import { AttentionPoint } from '../entities';

export interface IAttentionPointRepository {
  findById(id: AttentionPointId): Promise<AttentionPoint | null>;
  findByPropertyId(propertyId: PropertyId): Promise<AttentionPoint[]>;
  findOpenByPropertyId(propertyId: PropertyId): Promise<AttentionPoint[]>;
  save(point: AttentionPoint): Promise<void>;
  delete(id: AttentionPointId): Promise<boolean>;
}

export const ATTENTION_POINT_REPOSITORY = Symbol('IAttentionPointRepository');
