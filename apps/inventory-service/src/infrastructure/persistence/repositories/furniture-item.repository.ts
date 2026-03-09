import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import {
  IFurnitureItemRepository,
  PropertyFurnitureItem,
  FurnitureAssessment,
  FurnitureAssessmentWithRefs,
  NewFurnitureItem,
} from '../../../domain/repositories';

@Injectable()
export class DrizzleFurnitureItemRepository implements IFurnitureItemRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findByProperty(propertyId: string): Promise<PropertyFurnitureItem[]> {
    const rows = await this.db
      .select({
        id: schema.propertyFurnitureItems.id,
        propertyId: schema.propertyFurnitureItems.propertyId,
        roomType: schema.propertyFurnitureItems.roomType,
        roomIndex: schema.propertyFurnitureItems.roomIndex,
        catalogItemId: schema.propertyFurnitureItems.catalogItemId,
        customLabel: schema.propertyFurnitureItems.customLabel,
        expectedQuantity: schema.propertyFurnitureItems.expectedQuantity,
        categoryCode: schema.furnitureCategories.code,
        categoryLabel: schema.furnitureCategories.label,
        itemCode: schema.furnitureCatalogItems.code,
        itemLabel: schema.furnitureCatalogItems.label,
      })
      .from(schema.propertyFurnitureItems)
      .leftJoin(
        schema.furnitureCatalogItems,
        eq(schema.propertyFurnitureItems.catalogItemId, schema.furnitureCatalogItems.id),
      )
      .leftJoin(
        schema.furnitureCategories,
        eq(schema.furnitureCatalogItems.categoryId, schema.furnitureCategories.id),
      )
      .where(eq(schema.propertyFurnitureItems.propertyId, propertyId));

    return rows.map((row) => this.toPropertyFurnitureItem(row));
  }

  async findByPropertyRoom(
    propertyId: string,
    roomType: string,
    roomIndex: number,
  ): Promise<PropertyFurnitureItem[]> {
    const rows = await this.db
      .select({
        id: schema.propertyFurnitureItems.id,
        propertyId: schema.propertyFurnitureItems.propertyId,
        roomType: schema.propertyFurnitureItems.roomType,
        roomIndex: schema.propertyFurnitureItems.roomIndex,
        catalogItemId: schema.propertyFurnitureItems.catalogItemId,
        customLabel: schema.propertyFurnitureItems.customLabel,
        expectedQuantity: schema.propertyFurnitureItems.expectedQuantity,
        categoryCode: schema.furnitureCategories.code,
        categoryLabel: schema.furnitureCategories.label,
        itemCode: schema.furnitureCatalogItems.code,
        itemLabel: schema.furnitureCatalogItems.label,
      })
      .from(schema.propertyFurnitureItems)
      .leftJoin(
        schema.furnitureCatalogItems,
        eq(schema.propertyFurnitureItems.catalogItemId, schema.furnitureCatalogItems.id),
      )
      .leftJoin(
        schema.furnitureCategories,
        eq(schema.furnitureCatalogItems.categoryId, schema.furnitureCategories.id),
      )
      .where(
        and(
          eq(schema.propertyFurnitureItems.propertyId, propertyId),
          eq(schema.propertyFurnitureItems.roomType, roomType),
          eq(schema.propertyFurnitureItems.roomIndex, roomIndex),
        ),
      );

    return rows.map((row) => this.toPropertyFurnitureItem(row));
  }

  async saveItems(propertyId: string, items: NewFurnitureItem[]): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .delete(schema.propertyFurnitureItems)
        .where(eq(schema.propertyFurnitureItems.propertyId, propertyId));

      if (items.length === 0) {
        return;
      }

      await tx.insert(schema.propertyFurnitureItems).values(
        items.map((item) => ({
          propertyId,
          roomType: item.roomType,
          roomIndex: item.roomIndex,
          catalogItemId: item.catalogItemId,
          customLabel: item.customLabel,
          expectedQuantity: item.expectedQuantity,
        })),
      );
    });
  }

  async deleteByProperty(propertyId: string): Promise<void> {
    await this.db
      .delete(schema.propertyFurnitureItems)
      .where(eq(schema.propertyFurnitureItems.propertyId, propertyId));
  }

  async findAssessments(
    inspectionId: string,
    roomId: string,
  ): Promise<FurnitureAssessmentWithRefs[]> {
    const rows = await this.db
      .select({
        id: schema.furnitureAssessments.id,
        furnitureItemId: schema.furnitureAssessments.furnitureItemId,
        inspectionId: schema.furnitureAssessments.inspectionId,
        roomId: schema.furnitureAssessments.roomId,
        observedQuantity: schema.furnitureAssessments.observedQuantity,
        condition: schema.furnitureAssessments.condition,
        comment: schema.furnitureAssessments.comment,
        expectedQuantity: schema.propertyFurnitureItems.expectedQuantity,
        customLabel: schema.propertyFurnitureItems.customLabel,
        categoryCode: schema.furnitureCategories.code,
        categoryLabel: schema.furnitureCategories.label,
        itemCode: schema.furnitureCatalogItems.code,
        itemLabel: schema.furnitureCatalogItems.label,
      })
      .from(schema.furnitureAssessments)
      .innerJoin(
        schema.propertyFurnitureItems,
        eq(schema.furnitureAssessments.furnitureItemId, schema.propertyFurnitureItems.id),
      )
      .leftJoin(
        schema.furnitureCatalogItems,
        eq(schema.propertyFurnitureItems.catalogItemId, schema.furnitureCatalogItems.id),
      )
      .leftJoin(
        schema.furnitureCategories,
        eq(schema.furnitureCatalogItems.categoryId, schema.furnitureCategories.id),
      )
      .where(
        and(
          eq(schema.furnitureAssessments.inspectionId, inspectionId),
          eq(schema.furnitureAssessments.roomId, roomId),
        ),
      );

    return rows.map((row) => ({
      id: row.id,
      furnitureItemId: row.furnitureItemId,
      inspectionId: row.inspectionId,
      roomId: row.roomId,
      observedQuantity: row.observedQuantity,
      condition: row.condition,
      comment: row.comment,
      expectedQuantity: row.expectedQuantity,
      categoryCode: row.categoryCode ?? '',
      categoryLabel: row.categoryLabel ?? '',
      itemCode: row.itemCode ?? '',
      itemLabel: row.itemLabel ?? row.customLabel ?? '',
    }));
  }

  async upsertAssessment(
    assessment: Omit<FurnitureAssessment, 'id'>,
  ): Promise<FurnitureAssessment> {
    const [row] = await this.db
      .insert(schema.furnitureAssessments)
      .values({
        furnitureItemId: assessment.furnitureItemId,
        inspectionId: assessment.inspectionId,
        roomId: assessment.roomId,
        observedQuantity: assessment.observedQuantity,
        condition: assessment.condition,
        comment: assessment.comment,
      })
      .onConflictDoUpdate({
        target: [
          schema.furnitureAssessments.furnitureItemId,
          schema.furnitureAssessments.inspectionId,
        ],
        set: {
          observedQuantity: assessment.observedQuantity,
          condition: assessment.condition,
          comment: assessment.comment,
          updatedAt: new Date(),
        },
      })
      .returning();

    return {
      id: row.id,
      furnitureItemId: row.furnitureItemId,
      inspectionId: row.inspectionId,
      roomId: row.roomId,
      observedQuantity: row.observedQuantity,
      condition: row.condition,
      comment: row.comment,
    };
  }

  private toPropertyFurnitureItem(row: {
    id: string;
    propertyId: string;
    roomType: string;
    roomIndex: number;
    catalogItemId: string | null;
    customLabel: string | null;
    expectedQuantity: number;
    categoryCode: string | null;
    categoryLabel: string | null;
    itemCode: string | null;
    itemLabel: string | null;
  }): PropertyFurnitureItem {
    return {
      id: row.id,
      propertyId: row.propertyId,
      roomType: row.roomType,
      roomIndex: row.roomIndex,
      catalogItemId: row.catalogItemId,
      customLabel: row.customLabel,
      expectedQuantity: row.expectedQuantity,
      categoryCode: row.categoryCode ?? '',
      categoryLabel: row.categoryLabel ?? '',
      itemCode: row.itemCode ?? '',
      itemLabel: row.itemLabel ?? '',
    };
  }
}
