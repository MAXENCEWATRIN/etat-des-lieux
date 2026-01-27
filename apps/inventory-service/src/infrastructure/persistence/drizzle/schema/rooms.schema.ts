import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';
import { photos360 } from './photos360.schema';

export const rooms = pgTable('rooms', {
  id: uuid('id').primaryKey().defaultRandom(),
  inspectionId: uuid('inspection_id')
    .notNull()
    .references(() => inspections.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  orderIndex: integer('order_index').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  inspection: one(inspections, {
    fields: [rooms.inspectionId],
    references: [inspections.id],
  }),
  photos360: many(photos360),
}));
