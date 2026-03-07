import { pgTable, uuid, varchar, integer, timestamp } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { elementTypes } from './element-types.schema';

export const elementNatures = pgTable('element_natures', {
  id: uuid('id').primaryKey().defaultRandom(),
  code: varchar('code', { length: 50 }).notNull().unique(),
  label: varchar('label', { length: 100 }).notNull(),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const elementNaturesRelations = relations(elementNatures, ({ many }) => ({
  types: many(elementTypes),
}));
