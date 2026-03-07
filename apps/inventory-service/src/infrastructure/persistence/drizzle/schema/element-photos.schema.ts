import { pgTable, uuid, text, bigint, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { elements } from './elements.schema';

export const elementPhotos = pgTable('element_photos', {
  id: uuid('id').primaryKey().defaultRandom(),
  elementId: uuid('element_id')
    .notNull()
    .references(() => elements.id, { onDelete: 'cascade' }),
  storageUrl: text('storage_url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  fileSize: bigint('file_size', { mode: 'number' }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const elementPhotosRelations = relations(elementPhotos, ({ one }) => ({
  element: one(elements, {
    fields: [elementPhotos.elementId],
    references: [elements.id],
  }),
}));
