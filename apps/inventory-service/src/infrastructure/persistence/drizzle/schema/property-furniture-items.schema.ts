import { pgTable, uuid, varchar, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { properties } from './properties.schema';
import { furnitureCatalogItems } from './furniture-catalog-items.schema';
import { furnitureAssessments } from './furniture-assessments.schema';

export const propertyFurnitureItems = pgTable(
  'property_furniture_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    propertyId: uuid('property_id')
      .notNull()
      .references(() => properties.id, { onDelete: 'cascade' }),
    roomType: varchar('room_type', { length: 50 }).notNull(),
    roomIndex: integer('room_index').notNull().default(0),
    catalogItemId: uuid('catalog_item_id').references(() => furnitureCatalogItems.id, {
      onDelete: 'set null',
    }),
    customLabel: varchar('custom_label', { length: 150 }),
    expectedQuantity: integer('expected_quantity').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('property_furniture_items_property_room_idx').on(
      table.propertyId,
      table.roomType,
      table.roomIndex,
    ),
  ],
);

export const propertyFurnitureItemsRelations = relations(
  propertyFurnitureItems,
  ({ one, many }) => ({
    property: one(properties, {
      fields: [propertyFurnitureItems.propertyId],
      references: [properties.id],
    }),
    catalogItem: one(furnitureCatalogItems, {
      fields: [propertyFurnitureItems.catalogItemId],
      references: [furnitureCatalogItems.id],
    }),
    furnitureAssessments: many(furnitureAssessments),
  }),
);
