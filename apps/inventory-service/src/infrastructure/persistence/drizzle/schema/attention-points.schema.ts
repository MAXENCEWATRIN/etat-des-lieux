import { pgTable, uuid, varchar, text, boolean, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { properties } from './properties.schema';
import { inspections } from './inspections.schema';
import { pointReviews } from './point-reviews.schema';

export const attentionPoints = pgTable(
  'attention_points',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    propertyId: uuid('property_id')
      .notNull()
      .references(() => properties.id, { onDelete: 'cascade' }),
    roomName: varchar('room_name', { length: 100 }).notNull(),
    category: varchar('category', { length: 50 }).notNull(), // 'DEGRADATION' | 'EQUIPMENT' | 'CLEANLINESS' | 'OTHER'
    currentStatus: varchar('current_status', { length: 20 }).notNull().default('OPEN'), // 'OPEN' | 'STABLE' | 'IMPROVED' | 'WORSENED' | 'CLOSED'
    currentDescription: text('current_description').notNull(),
    isClosed: boolean('is_closed').notNull().default(false),
    inspectionId: uuid('inspection_id').references(() => inspections.id),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('attention_points_property_id_idx').on(table.propertyId)],
);

export const attentionPointsRelations = relations(attentionPoints, ({ one, many }) => ({
  property: one(properties, {
    fields: [attentionPoints.propertyId],
    references: [properties.id],
  }),
  reviews: many(pointReviews),
}));
