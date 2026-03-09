import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { furnitureCatalogItems } from './furniture-catalog-items.schema';

export const furnitureCategories = pgTable('furniture_categories', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  label: varchar('label', { length: 100 }).notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const furnitureCategoriesRelations = relations(furnitureCategories, ({ many }) => ({
  furnitureCatalogItems: many(furnitureCatalogItems),
}));
