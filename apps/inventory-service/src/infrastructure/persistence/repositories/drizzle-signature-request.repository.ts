import { Injectable, Inject } from '@nestjs/common';
import { eq, sql } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { ISignatureRequestRepository } from '../../../domain/repositories';
import { SignatureRequest, SignerInfo, SignatureProof } from '../../../domain/entities';
import { SignatureRequestId, InspectionId } from '../../../domain/identifiers';
import { SignatureRequestStatus, SignatureMode } from '@inventory-poc/shared-kernel';

@Injectable()
export class DrizzleSignatureRequestRepository implements ISignatureRequestRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: string): Promise<SignatureRequest | null> {
    const rows = await this.db
      .select()
      .from(schema.signatureRequests)
      .where(eq(schema.signatureRequests.id, id))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toDomain(rows[0]);
  }

  async findByToken(token: string): Promise<SignatureRequest | null> {
    // Use PostgreSQL JSONB containment operator @> to find a signer by token
    const rows = await this.db
      .select()
      .from(schema.signatureRequests)
      .where(
        sql`${schema.signatureRequests.signers} @> ${JSON.stringify([{ token }])}::jsonb`,
      )
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toDomain(rows[0]);
  }

  async findActiveByInspectionId(inspectionId: string): Promise<SignatureRequest | null> {
    const terminalStatuses: string[] = [
      SignatureRequestStatus.COMPLETED,
      SignatureRequestStatus.EXPIRED,
      SignatureRequestStatus.CANCELLED,
    ];

    const rows = await this.db
      .select()
      .from(schema.signatureRequests)
      .where(eq(schema.signatureRequests.inspectionId, inspectionId))
      .limit(20);

    const active = rows.find((r) => !terminalStatuses.includes(r.status));
    if (!active) {
      return null;
    }

    return this.toDomain(active);
  }

  async findByInspectionId(inspectionId: string): Promise<SignatureRequest[]> {
    const rows = await this.db
      .select()
      .from(schema.signatureRequests)
      .where(eq(schema.signatureRequests.inspectionId, inspectionId));

    return rows.map((r) => this.toDomain(r));
  }

  async save(request: SignatureRequest): Promise<void> {
    const data = this.toPersistence(request);

    await this.db
      .insert(schema.signatureRequests)
      .values(data)
      .onConflictDoUpdate({
        target: schema.signatureRequests.id,
        set: {
          ...data,
          updatedAt: new Date(),
        },
      });
  }

  private toDomain(row: typeof schema.signatureRequests.$inferSelect): SignatureRequest {
    return SignatureRequest.reconstitute(
      SignatureRequestId.fromString(row.id),
      InspectionId.fromString(row.inspectionId),
      row.status as SignatureRequestStatus,
      row.mode as SignatureMode,
      row.documentSha256,
      row.pdfStorageKey,
      row.signedPdfStorageKey ?? null,
      (row.agentProof as SignatureProof | null) ?? null,
      (row.signers as SignerInfo[]) ?? [],
      row.createdAt,
      row.updatedAt,
      row.expiresAt,
      row.completedAt ?? null,
      row.cancelledAt ?? null,
      row.cancellationReason ?? null,
    );
  }

  private toPersistence(
    request: SignatureRequest,
  ): typeof schema.signatureRequests.$inferInsert {
    return {
      id: request.id.value,
      inspectionId: request.inspectionId.value,
      status: request.status,
      mode: request.mode,
      documentSha256: request.documentSha256,
      pdfStorageKey: request.pdfStorageKey,
      signedPdfStorageKey: request.signedPdfStorageKey,
      agentProof: request.agentProof,
      signers: request.signers as SignerInfo[],
      expiresAt: request.expiresAt,
      completedAt: request.completedAt,
      cancelledAt: request.cancelledAt,
      cancellationReason: request.cancellationReason,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    };
  }
}
