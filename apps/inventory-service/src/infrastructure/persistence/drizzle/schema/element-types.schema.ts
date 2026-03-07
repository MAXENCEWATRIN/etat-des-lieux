import { pgTable, uuid, varchar, integer, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { elementNatures } from './element-natures.schema';

export const elementTypes = pgTable(
  'element_types',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    natureId: uuid('nature_id')
      .notNull()
      .references(() => elementNatures.id, { onDelete: 'cascade' }),
    code: varchar('code', { length: 100 }).notNull(),
    label: varchar('label', { length: 150 }).notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('element_types_nature_id_code_idx').on(table.natureId, table.code)],
);

export const elementTypesRelations = relations(elementTypes, ({ one }) => ({
  nature: one(elementNatures, {
    fields: [elementTypes.natureId],
    references: [elementNatures.id],
  }),
}));
