import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { IInspectionRepository } from '../../../domain/repositories';
import { InventoryInspection } from '../../../domain/aggregates';
import { Room } from '../../../domain/entities';
import { InspectionId, PropertyId, RoomId } from '../../../domain/identifiers';
import { Photo360Metadata } from '../../../domain/value-objects';
import { InspectionStatus, InspectionType } from '@inventory-poc/shared-kernel';
import { RoomStatus } from '../../../domain/value-objects';

@Injectable()
export class DrizzleInspectionRepository implements IInspectionRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: InspectionId): Promise<InventoryInspection | null> {
    const rows = await this.db
      .select()
      .from(schema.inspections)
      .where(eq(schema.inspections.id, id.value))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    const inspectionRow = rows[0];
    const rooms = await this.loadRooms(id.value);

    return this.toDomain(inspectionRow, rooms);
  }

  async findByPropertyId(propertyId: PropertyId): Promise<InventoryInspection[]> {
    const rows = await this.db
      .select()
      .from(schema.inspections)
      .where(eq(schema.inspections.propertyId, propertyId.value));

    const inspections: InventoryInspection[] = [];

    for (const row of rows) {
      const rooms = await this.loadRooms(row.id);
      inspections.push(this.toDomain(row, rooms));
    }

    return inspections;
  }

  async save(inspection: InventoryInspection): Promise<void> {
    await this.db.transaction(async (tx) => {
      // Upsert inspection
      const inspectionData = this.toPersistence(inspection);
      await tx
        .insert(schema.inspections)
        .values(inspectionData)
        .onConflictDoUpdate({
          target: schema.inspections.id,
          set: {
            ...inspectionData,
            updatedAt: new Date(),
          },
        });

      // Sync rooms
      const existingRoomIds = await tx
        .select({ id: schema.rooms.id })
        .from(schema.rooms)
        .where(eq(schema.rooms.inspectionId, inspection.id.value));

      const existingIds = new Set(existingRoomIds.map((r) => r.id));
      const currentIds = new Set(inspection.rooms.keys());

      // Delete removed rooms
      for (const existingId of existingIds) {
        if (!currentIds.has(existingId)) {
          await tx.delete(schema.rooms).where(eq(schema.rooms.id, existingId));
        }
      }

      // Upsert rooms
      for (const [roomId, room] of inspection.rooms) {
        const roomData = {
          id: roomId,
          inspectionId: inspection.id.value,
          name: room.name,
          orderIndex: room.orderIndex,
          status: room.status,
          consolidationText: room.consolidationText,
          enrichedConsolidationText: room.enrichedConsolidationText,
          createdAt: room.createdAt,
        };

        await tx
          .insert(schema.rooms)
          .values(roomData)
          .onConflictDoUpdate({
            target: schema.rooms.id,
            set: roomData,
          });

        // Sync photos for this room
        for (const [photoId, metadata] of room.photos360) {
          const photoData = {
            id: photoId,
            roomId: roomId,
            storageUrl: metadata.storageUrl,
            thumbnailUrl: metadata.thumbnailUrl,
            capturedAt: metadata.capturedAt,
            fileSize: metadata.fileSize,
            exifData: metadata.exifData,
            createdAt: new Date(),
          };

          await tx
            .insert(schema.photos360)
            .values(photoData)
            .onConflictDoUpdate({
              target: schema.photos360.id,
              set: photoData,
            });
        }
      }
    });
  }

  async delete(id: InspectionId): Promise<boolean> {
    const result = await this.db
      .delete(schema.inspections)
      .where(eq(schema.inspections.id, id.value));

    return (result.rowCount ?? 0) > 0;
  }

  private async loadRooms(inspectionId: string): Promise<Map<string, Room>> {
    const roomRows = await this.db
      .select()
      .from(schema.rooms)
      .where(eq(schema.rooms.inspectionId, inspectionId));

    const rooms = new Map<string, Room>();

    for (const roomRow of roomRows) {
      const photoRows = await this.db
        .select()
        .from(schema.photos360)
        .where(eq(schema.photos360.roomId, roomRow.id));

      const photos = new Map<string, Photo360Metadata>();
      for (const photoRow of photoRows) {
        photos.set(
          photoRow.id,
          Photo360Metadata.create(
            photoRow.storageUrl,
            photoRow.thumbnailUrl,
            photoRow.capturedAt,
            Number(photoRow.fileSize ?? 0),
            photoRow.exifData as Record<string, unknown> | null,
          ),
        );
      }

      const room = Room.reconstitute(
        RoomId.fromString(roomRow.id),
        roomRow.name,
        roomRow.orderIndex,
        photos,
        roomRow.createdAt,
        (roomRow.status as RoomStatus) ?? RoomStatus.OPEN,
        roomRow.consolidationText ?? null,
        roomRow.enrichedConsolidationText ?? null,
      );

      rooms.set(roomRow.id, room);
    }

    return rooms;
  }

  private toDomain(
    row: typeof schema.inspections.$inferSelect,
    rooms: Map<string, Room>,
  ): InventoryInspection {
    return InventoryInspection.reconstitute(
      InspectionId.fromString(row.id),
      PropertyId.fromString(row.propertyId),
      row.type as InspectionType,
      row.status as InspectionStatus,
      row.scheduledDate ? new Date(row.scheduledDate) : null,
      row.agentId,
      row.tenantId,
      row.tenantFirstName ?? null,
      row.tenantLastName ?? null,
      row.pdfUrl,
      row.globalSummary ?? null,
      rooms,
      row.createdAt,
      row.updatedAt,
      row.tenantEmail ?? null,
      row.signedPdfUrl ?? null,
    );
  }

  private toPersistence(inspection: InventoryInspection): typeof schema.inspections.$inferInsert {
    return {
      id: inspection.id.value,
      propertyId: inspection.propertyId.value,
      type: inspection.type,
      status: inspection.status,
      scheduledDate: inspection.scheduledDate?.toISOString().split('T')[0] ?? null,
      agentId: inspection.agentId,
      tenantId: inspection.tenantId,
      tenantFirstName: inspection.tenantFirstName,
      tenantLastName: inspection.tenantLastName,
      tenantEmail: inspection.tenantEmail,
      pdfUrl: inspection.pdfUrl,
      signedPdfUrl: inspection.signedPdfUrl,
      globalSummary: inspection.globalSummary,
      createdAt: inspection.createdAt,
      updatedAt: inspection.updatedAt,
    };
  }
}
