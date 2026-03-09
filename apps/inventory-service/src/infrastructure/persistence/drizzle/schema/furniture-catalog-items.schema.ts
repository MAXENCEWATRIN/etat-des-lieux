import { pgTable, uuid, varchar, integer, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { furnitureCategories } from './furniture-categories.schema';

export const furnitureCatalogItems = pgTable(
  'furniture_catalog_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    categoryId: uuid('category_id')
      .notNull()
      .references(() => furnitureCategories.id, { onDelete: 'cascade' }),
    code: varchar('code', { length: 100 }).notNull(),
    label: varchar('label', { length: 150 }).notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('furniture_catalog_items_category_id_code_idx').on(table.categoryId, table.code),
  ],
);

export const furnitureCatalogItemsRelations = relations(furnitureCatalogItems, ({ one }) => ({
  category: one(furnitureCategories, {
    fields: [furnitureCatalogItems.categoryId],
    references: [furnitureCategories.id],
  }),
}));
