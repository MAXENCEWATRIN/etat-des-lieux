import { pgTable, uuid, varchar, integer, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { propertyFurnitureItems } from './property-furniture-items.schema';
import { inspections } from './inspections.schema';
import { rooms } from './rooms.schema';

export const furnitureAssessments = pgTable(
  'furniture_assessments',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    furnitureItemId: uuid('furniture_item_id')
      .notNull()
      .references(() => propertyFurnitureItems.id, { onDelete: 'cascade' }),
    inspectionId: uuid('inspection_id')
      .notNull()
      .references(() => inspections.id, { onDelete: 'cascade' }),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    observedQuantity: integer('observed_quantity').notNull().default(0),
    condition: varchar('condition', { length: 20 }).notNull().default('NON_VERIFIE'),
    comment: text('comment'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('furniture_assessments_item_inspection_idx').on(
      table.furnitureItemId,
      table.inspectionId,
    ),
  ],
);

export const furnitureAssessmentsRelations = relations(furnitureAssessments, ({ one }) => ({
  furnitureItem: one(propertyFurnitureItems, {
    fields: [furnitureAssessments.furnitureItemId],
    references: [propertyFurnitureItems.id],
  }),
  inspection: one(inspections, {
    fields: [furnitureAssessments.inspectionId],
    references: [inspections.id],
  }),
  room: one(rooms, {
    fields: [furnitureAssessments.roomId],
    references: [rooms.id],
  }),
}));
