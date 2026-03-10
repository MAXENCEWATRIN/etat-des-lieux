import { pgTable, uuid, varchar, text, timestamp, jsonb, index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';

// Type-only imports for JSONB column typing
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SignatureProof = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SignerInfo = Record<string, any>;

export const signatureRequests = pgTable(
  'signature_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    inspectionId: uuid('inspection_id')
      .notNull()
      .references(() => inspections.id, { onDelete: 'cascade' }),
    status: varchar('status', { length: 30 }).notNull(),
    mode: varchar('mode', { length: 20 }).notNull(),
    documentSha256: varchar('document_sha256', { length: 64 }).notNull(),
    pdfStorageKey: text('pdf_storage_key').notNull(),
    signedPdfStorageKey: text('signed_pdf_storage_key'),
    agentProof: jsonb('agent_proof').$type<SignatureProof | null>(),
    signers: jsonb('signers').notNull().$type<SignerInfo[]>(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    cancellationReason: text('cancellation_reason'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('signature_requests_inspection_id_idx').on(table.inspectionId),
    index('signature_requests_status_idx').on(table.status),
  ],
);

export const signatureRequestsRelations = relations(signatureRequests, ({ one }) => ({
  inspection: one(inspections, {
    fields: [signatureRequests.inspectionId],
    references: [inspections.id],
  }),
}));
