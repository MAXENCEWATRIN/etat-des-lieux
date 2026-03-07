import { Injectable, Inject } from '@nestjs/common';
import { eq, and, asc } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import {
  IElementReferenceRepository,
  ElementNatureRef,
  ElementTypeRef,
} from '../../../domain/repositories';

@Injectable()
export class DrizzleElementReferenceRepository implements IElementReferenceRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findAllNatures(): Promise<ElementNatureRef[]> {
    const rows = await this.db
      .select()
      .from(schema.elementNatures)
      .orderBy(asc(schema.elementNatures.displayOrder));

    return rows.map((row) => this.toNatureRef(row));
  }

  async findTypesByNatureId(natureId: string): Promise<ElementTypeRef[]> {
    const rows = await this.db
      .select()
      .from(schema.elementTypes)
      .where(eq(schema.elementTypes.natureId, natureId))
      .orderBy(asc(schema.elementTypes.displayOrder));

    return rows.map((row) => this.toTypeRef(row));
  }

  async findAllTypesGroupedByNature(): Promise<Map<string, ElementTypeRef[]>> {
    const rows = await this.db
      .select()
      .from(schema.elementTypes)
      .orderBy(asc(schema.elementTypes.displayOrder));

    const grouped = new Map<string, ElementTypeRef[]>();
    for (const row of rows) {
      const existing = grouped.get(row.natureId) ?? [];
      existing.push(this.toTypeRef(row));
      grouped.set(row.natureId, existing);
    }

    return grouped;
  }

  async findNatureByCode(code: string): Promise<ElementNatureRef | null> {
    const rows = await this.db
      .select()
      .from(schema.elementNatures)
      .where(eq(schema.elementNatures.code, code))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toNatureRef(rows[0]);
  }

  async findTypeByNatureAndCode(natureId: string, typeCode: string): Promise<ElementTypeRef | null> {
    const rows = await this.db
      .select()
      .from(schema.elementTypes)
      .where(
        and(
          eq(schema.elementTypes.natureId, natureId),
          eq(schema.elementTypes.code, typeCode),
        ),
      )
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toTypeRef(rows[0]);
  }

  private toNatureRef(row: typeof schema.elementNatures.$inferSelect): ElementNatureRef {
    return {
      id: row.id,
      code: row.code,
      label: row.label,
      displayOrder: row.displayOrder,
    };
  }

  private toTypeRef(row: typeof schema.elementTypes.$inferSelect): ElementTypeRef {
    return {
      id: row.id,
      natureId: row.natureId,
      code: row.code,
      label: row.label,
      displayOrder: row.displayOrder,
    };
  }
}
