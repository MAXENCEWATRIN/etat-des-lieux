import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { IElementRepository } from '../../../domain/repositories';
import { Element } from '../../../domain/entities';
import { ElementId } from '../../../domain/identifiers';
import { ElementCondition } from '../../../domain/value-objects';

@Injectable()
export class DrizzleElementRepository implements IElementRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: ElementId): Promise<Element | null> {
    const rows = await this.db
      .select()
      .from(schema.elements)
      .where(eq(schema.elements.id, id.value))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toDomain(rows[0]);
  }

  async findByInspectionAndRoom(inspectionId: string, roomId: string): Promise<Element[]> {
    const rows = await this.db
      .select()
      .from(schema.elements)
      .where(
        and(
          eq(schema.elements.inspectionId, inspectionId),
          eq(schema.elements.roomId, roomId),
        ),
      );

    return rows.map((row) => this.toDomain(row));
  }

  async findByInspectionId(inspectionId: string): Promise<Element[]> {
    const rows = await this.db
      .select()
      .from(schema.elements)
      .where(eq(schema.elements.inspectionId, inspectionId));

    return rows.map((row) => this.toDomain(row));
  }

  async save(element: Element): Promise<void> {
    const data = this.toPersistence(element);
    await this.db
      .insert(schema.elements)
      .values(data)
      .onConflictDoUpdate({
        target: schema.elements.id,
        set: {
          condition: data.condition,
          description: data.description,
          updatedAt: new Date(),
        },
      });
  }

  async delete(id: ElementId): Promise<boolean> {
    const result = await this.db
      .delete(schema.elements)
      .where(eq(schema.elements.id, id.value));

    return (result.rowCount ?? 0) > 0;
  }

  private toDomain(row: typeof schema.elements.$inferSelect): Element {
    return Element.reconstitute({
      id: ElementId.fromString(row.id),
      inspectionId: row.inspectionId,
      roomId: row.roomId,
      natureId: row.natureId,
      typeId: row.typeId,
      condition: row.condition as ElementCondition,
      description: row.description,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  private toPersistence(element: Element): typeof schema.elements.$inferInsert {
    return {
      id: element.id.value,
      inspectionId: element.inspectionId,
      roomId: element.roomId,
      natureId: element.natureId,
      typeId: element.typeId,
      condition: element.condition,
      description: element.description,
      createdAt: element.createdAt,
      updatedAt: element.updatedAt,
    };
  }
}
