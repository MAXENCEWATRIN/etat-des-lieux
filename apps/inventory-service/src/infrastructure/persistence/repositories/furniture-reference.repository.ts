import { Injectable, Inject } from '@nestjs/common';
import { eq, asc } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import {
  IFurnitureReferenceRepository,
  FurnitureCategoryRef,
  FurnitureCatalogItemRef,
} from '../../../domain/repositories';

@Injectable()
export class DrizzleFurnitureReferenceRepository implements IFurnitureReferenceRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findAllCategories(): Promise<FurnitureCategoryRef[]> {
    const categories = await this.db
      .select()
      .from(schema.furnitureCategories)
      .orderBy(asc(schema.furnitureCategories.displayOrder));

    const items = await this.db
      .select()
      .from(schema.furnitureCatalogItems)
      .orderBy(asc(schema.furnitureCatalogItems.displayOrder));

    return categories.map((category) => ({
      id: category.id,
      code: category.code,
      label: category.label,
      items: items
        .filter((item) => item.categoryId === category.id)
        .map((item) => this.toCatalogItemRef(item)),
    }));
  }

  async findCategoryByCode(code: string): Promise<FurnitureCategoryRef | null> {
    const categoryRows = await this.db
      .select()
      .from(schema.furnitureCategories)
      .where(eq(schema.furnitureCategories.code, code))
      .limit(1);

    if (categoryRows.length === 0) {
      return null;
    }

    const category = categoryRows[0];

    const items = await this.db
      .select()
      .from(schema.furnitureCatalogItems)
      .where(eq(schema.furnitureCatalogItems.categoryId, category.id))
      .orderBy(asc(schema.furnitureCatalogItems.displayOrder));

    return {
      id: category.id,
      code: category.code,
      label: category.label,
      items: items.map((item) => this.toCatalogItemRef(item)),
    };
  }

  private toCatalogItemRef(
    row: typeof schema.furnitureCatalogItems.$inferSelect,
  ): FurnitureCatalogItemRef {
    return {
      id: row.id,
      code: row.code,
      label: row.label,
    };
  }
}
