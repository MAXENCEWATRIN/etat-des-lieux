import { pgTable, uuid, text, bigint, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { rooms } from './rooms.schema';

export const photos360 = pgTable('photos360', {
  id: uuid('id').primaryKey().defaultRandom(),
  roomId: uuid('room_id')
    .notNull()
    .references(() => rooms.id, { onDelete: 'cascade' }),
  storageUrl: text('storage_url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  capturedAt: timestamp('captured_at', { withTimezone: true }).defaultNow().notNull(),
  fileSize: bigint('file_size', { mode: 'number' }),
  exifData: jsonb('exif_data').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const photos360Relations = relations(photos360, ({ one }) => ({
  room: one(rooms, {
    fields: [photos360.roomId],
    references: [rooms.id],
  }),
}));
