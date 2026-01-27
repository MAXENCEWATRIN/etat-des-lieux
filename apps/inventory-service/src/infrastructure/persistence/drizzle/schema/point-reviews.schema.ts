import { pgTable, uuid, varchar, text, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { attentionPoints } from './attention-points.schema';
import { inspections } from './inspections.schema';

export const pointReviews = pgTable(
  'point_reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    pointId: uuid('point_id')
      .notNull()
      .references(() => attentionPoints.id, { onDelete: 'cascade' }),
    inspectionId: uuid('inspection_id')
      .notNull()
      .references(() => inspections.id, { onDelete: 'cascade' }),
    rawTranscription: text('raw_transcription').notNull(),
    improvedTranscription: text('improved_transcription'),
    audioDurationSeconds: integer('audio_duration_seconds'),
    statusBefore: varchar('status_before', { length: 20 }).notNull(),
    statusAfter: varchar('status_after', { length: 20 }).notNull(),
    photos360Ids: uuid('photos360_ids').array(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('point_reviews_point_id_idx').on(table.pointId),
    index('point_reviews_inspection_id_idx').on(table.inspectionId),
  ],
);

export const pointReviewsRelations = relations(pointReviews, ({ one }) => ({
  point: one(attentionPoints, {
    fields: [pointReviews.pointId],
    references: [attentionPoints.id],
  }),
  inspection: one(inspections, {
    fields: [pointReviews.inspectionId],
    references: [inspections.id],
  }),
}));
