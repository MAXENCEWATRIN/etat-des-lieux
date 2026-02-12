import { RoomDescriptionId, InspectionId, PropertyId } from '../identifiers';
import { RoomDescription } from '../entities';

export interface IRoomDescriptionRepository {
  findById(id: RoomDescriptionId): Promise<RoomDescription | null>;
  findByInspectionId(inspectionId: InspectionId): Promise<RoomDescription[]>;
  findByPropertyId(propertyId: PropertyId): Promise<RoomDescription[]>;
  save(description: RoomDescription): Promise<void>;
  delete(id: RoomDescriptionId): Promise<boolean>;
}

export const ROOM_DESCRIPTION_REPOSITORY = Symbol('IRoomDescriptionRepository');
