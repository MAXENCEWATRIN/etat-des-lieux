import { Injectable, Inject } from '@nestjs/common';
import { eq, and } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { IAttentionPointRepository } from '../../../domain/repositories';
import { AttentionPoint, PointReview } from '../../../domain/entities';
import { AttentionPointId, PropertyId, PointReviewId, Photo360Id } from '../../../domain/identifiers';
import { VoiceNote } from '../../../domain/value-objects';
import { PointStatus, PointCategory } from '@inventory-poc/shared-kernel';

@Injectable()
export class DrizzleAttentionPointRepository implements IAttentionPointRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: AttentionPointId): Promise<AttentionPoint | null> {
    const rows = await this.db
      .select()
      .from(schema.attentionPoints)
      .where(eq(schema.attentionPoints.id, id.value))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    const reviews = await this.loadReviews(id.value);
    return this.toDomain(rows[0], reviews);
  }

  async findByPropertyId(propertyId: PropertyId): Promise<AttentionPoint[]> {
    const rows = await this.db
      .select()
      .from(schema.attentionPoints)
      .where(eq(schema.attentionPoints.propertyId, propertyId.value));

    const points: AttentionPoint[] = [];
    for (const row of rows) {
      const reviews = await this.loadReviews(row.id);
      points.push(this.toDomain(row, reviews));
    }

    return points;
  }

  async findOpenByPropertyId(propertyId: PropertyId): Promise<AttentionPoint[]> {
    const rows = await this.db
      .select()
      .from(schema.attentionPoints)
      .where(
        and(
          eq(schema.attentionPoints.propertyId, propertyId.value),
          eq(schema.attentionPoints.isClosed, false),
        ),
      );

    const points: AttentionPoint[] = [];
    for (const row of rows) {
      const reviews = await this.loadReviews(row.id);
      points.push(this.toDomain(row, reviews));
    }

    return points;
  }

  async save(point: AttentionPoint): Promise<void> {
    await this.db.transaction(async (tx) => {
      // Upsert attention point
      const pointData = this.toPersistence(point);
      await tx
        .insert(schema.attentionPoints)
        .values(pointData)
        .onConflictDoUpdate({
          target: schema.attentionPoints.id,
          set: {
            ...pointData,
            updatedAt: new Date(),
          },
        });

      // Sync reviews
      for (const review of point.reviews) {
        const reviewData = {
          id: review.id.value,
          pointId: point.id.value,
          inspectionId: review.inspectionId,
          rawTranscription: review.voiceNote.rawTranscription,
          improvedTranscription: review.voiceNote.improvedTranscription,
          audioDurationSeconds: review.voiceNote.audioDurationSeconds,
          statusBefore: review.statusBefore,
          statusAfter: review.statusAfter,
          photos360Ids: review.photos360Ids.map((id) => id.value),
          createdAt: review.createdAt,
        };

        await tx
          .insert(schema.pointReviews)
          .values(reviewData)
          .onConflictDoNothing();
      }
    });
  }

  async delete(id: AttentionPointId): Promise<boolean> {
    const result = await this.db
      .delete(schema.attentionPoints)
      .where(eq(schema.attentionPoints.id, id.value));

    return (result.rowCount ?? 0) > 0;
  }

  private async loadReviews(pointId: string): Promise<PointReview[]> {
    const reviewRows = await this.db
      .select()
      .from(schema.pointReviews)
      .where(eq(schema.pointReviews.pointId, pointId));

    return reviewRows.map((row) => ({
      id: PointReviewId.fromString(row.id),
      inspectionId: row.inspectionId,
      voiceNote: VoiceNote.create(
        row.rawTranscription,
        row.improvedTranscription,
        row.audioDurationSeconds,
      ),
      statusBefore: row.statusBefore as PointStatus,
      statusAfter: row.statusAfter as PointStatus,
      photos360Ids: (row.photos360Ids ?? []).map((id) => Photo360Id.fromString(id)),
      createdAt: row.createdAt,
    }));
  }

  private toDomain(
    row: typeof schema.attentionPoints.$inferSelect,
    reviews: PointReview[],
  ): AttentionPoint {
    return AttentionPoint.reconstitute(
      AttentionPointId.fromString(row.id),
      PropertyId.fromString(row.propertyId),
      row.roomName,
      row.category as PointCategory,
      row.currentStatus as PointStatus,
      row.currentDescription,
      row.isClosed,
      reviews,
      row.createdAt,
      row.updatedAt,
      row.inspectionId ?? null,
    );
  }

  private toPersistence(point: AttentionPoint): typeof schema.attentionPoints.$inferInsert {
    return {
      id: point.id.value,
      propertyId: point.propertyId.value,
      roomName: point.roomName,
      category: point.category,
      currentStatus: point.currentStatus,
      currentDescription: point.currentDescription,
      isClosed: point.isClosed,
      inspectionId: point.inspectionId,
      createdAt: point.createdAt,
      updatedAt: point.updatedAt,
    };
  }
}
