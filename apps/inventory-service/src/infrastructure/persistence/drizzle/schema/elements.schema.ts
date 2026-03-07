import { pgTable, uuid, varchar, text, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';
import { rooms } from './rooms.schema';
import { elementNatures } from './element-natures.schema';
import { elementTypes } from './element-types.schema';
import { elementPhotos } from './element-photos.schema';

export const elements = pgTable(
  'elements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    inspectionId: uuid('inspection_id')
      .notNull()
      .references(() => inspections.id, { onDelete: 'cascade' }),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    natureId: uuid('nature_id')
      .notNull()
      .references(() => elementNatures.id),
    typeId: uuid('type_id')
      .notNull()
      .references(() => elementTypes.id),
    condition: varchar('condition', { length: 20 }).notNull().default('NON_VERIFIE'),
    description: text('description').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('elements_inspection_id_room_id_idx').on(table.inspectionId, table.roomId)],
);

export const elementsRelations = relations(elements, ({ one, many }) => ({
  inspection: one(inspections, {
    fields: [elements.inspectionId],
    references: [inspections.id],
  }),
  room: one(rooms, {
    fields: [elements.roomId],
    references: [rooms.id],
  }),
  nature: one(elementNatures, {
    fields: [elements.natureId],
    references: [elementNatures.id],
  }),
  type: one(elementTypes, {
    fields: [elements.typeId],
    references: [elementTypes.id],
  }),
  photos: many(elementPhotos),
}));
