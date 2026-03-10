import { pgTable, uuid, varchar, date, text, timestamp, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { properties } from './properties.schema';
import { rooms } from './rooms.schema';

export const inspections = pgTable(
  'inspections',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    propertyId: uuid('property_id')
      .notNull()
      .references(() => properties.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 20 }).notNull(), // 'ENTRY' | 'EXIT'
    status: varchar('status', { length: 20 }).notNull().default('IN_PROGRESS'), // 'IN_PROGRESS' | 'COMPLETED' | 'SIGNED'
    scheduledDate: date('scheduled_date'),
    agentId: uuid('agent_id'),
    tenantId: uuid('tenant_id'),
    tenantFirstName: varchar('tenant_first_name', { length: 100 }),
    tenantLastName: varchar('tenant_last_name', { length: 100 }),
    tenantEmail: varchar('tenant_email', { length: 255 }),
    pdfUrl: text('pdf_url'),
    signedPdfUrl: text('signed_pdf_url'),
    globalSummary: text('global_summary'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('inspections_property_id_idx').on(table.propertyId),
    index('inspections_agent_id_idx').on(table.agentId),
  ],
);

export const inspectionsRelations = relations(inspections, ({ one, many }) => ({
  property: one(properties, {
    fields: [inspections.propertyId],
    references: [properties.id],
  }),
  rooms: many(rooms),
}));
