import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { IRoomDescriptionRepository } from '../../../domain/repositories';
import { RoomDescription } from '../../../domain/entities';
import { RoomDescriptionId, InspectionId, RoomId, PropertyId } from '../../../domain/identifiers';

@Injectable()
export class DrizzleRoomDescriptionRepository implements IRoomDescriptionRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: RoomDescriptionId): Promise<RoomDescription | null> {
    const rows = await this.db
      .select()
      .from(schema.roomDescriptions)
      .where(eq(schema.roomDescriptions.id, id.value))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toDomain(rows[0]);
  }

  async findByInspectionId(inspectionId: InspectionId): Promise<RoomDescription[]> {
    const rows = await this.db
      .select()
      .from(schema.roomDescriptions)
      .where(eq(schema.roomDescriptions.inspectionId, inspectionId.value));

    return rows.map((row) => this.toDomain(row));
  }

  async findByPropertyId(propertyId: PropertyId): Promise<RoomDescription[]> {
    const rows = await this.db
      .select({ rd: schema.roomDescriptions })
      .from(schema.roomDescriptions)
      .innerJoin(
        schema.inspections,
        eq(schema.roomDescriptions.inspectionId, schema.inspections.id),
      )
      .where(eq(schema.inspections.propertyId, propertyId.value));

    return rows.map((row) => this.toDomain(row.rd));
  }

  async save(description: RoomDescription): Promise<void> {
    const data = this.toPersistence(description);
    await this.db
      .insert(schema.roomDescriptions)
      .values(data)
      .onConflictDoUpdate({
        target: schema.roomDescriptions.id,
        set: {
          improvedTranscription: data.improvedTranscription,
          updatedAt: new Date(),
        },
      });
  }

  async delete(id: RoomDescriptionId): Promise<boolean> {
    const result = await this.db
      .delete(schema.roomDescriptions)
      .where(eq(schema.roomDescriptions.id, id.value));

    return (result.rowCount ?? 0) > 0;
  }

  private toDomain(
    row: typeof schema.roomDescriptions.$inferSelect,
  ): RoomDescription {
    return RoomDescription.reconstitute(
      RoomDescriptionId.fromString(row.id),
      InspectionId.fromString(row.inspectionId),
      RoomId.fromString(row.roomId),
      row.roomName,
      row.rawTranscription,
      row.improvedTranscription,
      row.audioDurationSeconds,
      row.createdAt,
      row.updatedAt,
    );
  }

  private toPersistence(
    description: RoomDescription,
  ): typeof schema.roomDescriptions.$inferInsert {
    return {
      id: description.id.value,
      inspectionId: description.inspectionId.value,
      roomId: description.roomId.value,
      roomName: description.roomName,
      rawTranscription: description.rawTranscription,
      improvedTranscription: description.improvedTranscription,
      audioDurationSeconds: description.audioDurationSeconds,
      createdAt: description.createdAt,
      updatedAt: description.updatedAt,
    };
  }
}
