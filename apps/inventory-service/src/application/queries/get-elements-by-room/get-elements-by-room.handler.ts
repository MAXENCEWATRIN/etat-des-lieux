import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { GetElementsByRoomQuery } from './get-elements-by-room.query';
import {
  IInspectionRepository,
  INSPECTION_REPOSITORY,
  IElementRepository,
  ELEMENT_REPOSITORY,
  IElementReferenceRepository,
  ELEMENT_REFERENCE_REPOSITORY,
} from '../../../domain/repositories';
import { InspectionId } from '../../../domain/identifiers';
import { InspectionNotFoundException } from '../../../domain/exceptions';
import { ValidationException } from '@inventory-poc/ddd-building-blocks';
import { DRIZZLE_DB } from '../../../infrastructure/persistence/drizzle/drizzle.module';
import * as schema from '../../../infrastructure/persistence/drizzle/schema';

export interface ElementPhotoDto {
  id: string;
  storageUrl: string;
  thumbnailUrl: string | null;
}

export interface ElementDto {
  id: string;
  inspectionId: string;
  roomId: string;
  natureId: string;
  natureCode: string;
  natureLabel: string;
  typeId: string;
  typeCode: string;
  typeLabel: string;
  condition: string;
  description: string;
  photos: ElementPhotoDto[];
  createdAt: Date;
  updatedAt: Date;
}

@QueryHandler(GetElementsByRoomQuery)
export class GetElementsByRoomHandler
  implements IQueryHandler<GetElementsByRoomQuery, ElementDto[]>
{
  constructor(
    @Inject(INSPECTION_REPOSITORY)
    private readonly inspectionRepository: IInspectionRepository,
    @Inject(ELEMENT_REPOSITORY)
    private readonly elementRepository: IElementRepository,
    @Inject(ELEMENT_REFERENCE_REPOSITORY)
    private readonly elementReferenceRepository: IElementReferenceRepository,
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async execute(query: GetElementsByRoomQuery): Promise<ElementDto[]> {
    const inspectionId = InspectionId.fromString(query.inspectionId);

    // Validate inspection exists
    const inspection = await this.inspectionRepository.findById(inspectionId);
    if (!inspection) {
      throw new InspectionNotFoundException(query.inspectionId);
    }

    // Validate room exists
    const rooms = Array.from(inspection.rooms.values());
    const room = rooms.find((r) => r.id.value === query.roomId);
    if (!room) {
      throw new ValidationException(
        `Room ${query.roomId} not found in inspection ${query.inspectionId}`,
      );
    }

    // Load elements for this inspection + room
    const elements = await this.elementRepository.findByInspectionAndRoom(
      query.inspectionId,
      query.roomId,
    );

    if (elements.length === 0) {
      return [];
    }

    // Load reference data for enrichment
    const natures = await this.elementReferenceRepository.findAllNatures();
    const typesGrouped = await this.elementReferenceRepository.findAllTypesGroupedByNature();

    const natureMap = new Map(natures.map((n) => [n.id, n]));

    // Load photos for all elements in this room
    const elementIds = elements.map((e) => e.id.value);
    const allPhotos = await this.db
      .select()
      .from(schema.elementPhotos)
      .where(
        elementIds.length === 1
          ? eq(schema.elementPhotos.elementId, elementIds[0])
          : sql`${schema.elementPhotos.elementId} IN (${sql.join(
              elementIds.map((id) => sql`${id}`),
              sql`, `,
            )})`,
      );

    const photosByElement = new Map<string, ElementPhotoDto[]>();
    for (const photo of allPhotos) {
      const list = photosByElement.get(photo.elementId) ?? [];
      list.push({
        id: photo.id,
        storageUrl: photo.storageUrl,
        thumbnailUrl: photo.thumbnailUrl,
      });
      photosByElement.set(photo.elementId, list);
    }

    return elements.map((element) => {
      const nature = natureMap.get(element.natureId);
      const typesForNature = typesGrouped.get(element.natureId) ?? [];
      const type = typesForNature.find((t) => t.id === element.typeId);

      return {
        id: element.id.value,
        inspectionId: element.inspectionId,
        roomId: element.roomId,
        natureId: element.natureId,
        natureCode: nature?.code ?? '',
        natureLabel: nature?.label ?? '',
        typeId: element.typeId,
        typeCode: type?.code ?? '',
        typeLabel: type?.label ?? '',
        condition: element.condition,
        description: element.description,
        photos: photosByElement.get(element.id.value) ?? [],
        createdAt: element.createdAt,
        updatedAt: element.updatedAt,
      };
    });
  }
}
