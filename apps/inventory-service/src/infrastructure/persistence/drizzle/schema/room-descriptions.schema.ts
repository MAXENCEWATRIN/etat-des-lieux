import { pgTable, uuid, varchar, text, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';
import { rooms } from './rooms.schema';

export const roomDescriptions = pgTable(
  'room_descriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    inspectionId: uuid('inspection_id')
      .notNull()
      .references(() => inspections.id, { onDelete: 'cascade' }),
    roomId: uuid('room_id')
      .notNull()
      .references(() => rooms.id, { onDelete: 'cascade' }),
    roomName: varchar('room_name', { length: 100 }).notNull(),
    rawTranscription: text('raw_transcription').notNull(),
    improvedTranscription: text('improved_transcription'),
    orderIndex: integer('order_index').notNull().default(0),
    audioDurationSeconds: integer('audio_duration_seconds'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('room_descriptions_inspection_id_idx').on(table.inspectionId),
    index('room_descriptions_room_id_idx').on(table.roomId),
  ],
);

export const roomDescriptionsRelations = relations(roomDescriptions, ({ one }) => ({
  inspection: one(inspections, {
    fields: [roomDescriptions.inspectionId],
    references: [inspections.id],
  }),
  room: one(rooms, {
    fields: [roomDescriptions.roomId],
    references: [rooms.id],
  }),
}));
