# Drizzle ORM Patterns

Référence pour l'utilisation de Drizzle ORM dans ce projet.

## Schema convention
```typescript
import { pgTable, uuid, varchar, text, timestamp, pgEnum, boolean, integer, bigint, jsonb } from 'drizzle-orm/pg-core';

export const inspectionTypeEnum = pgEnum('inspection_type', ['ENTRY', 'EXIT']);
export const inspectionStatusEnum = pgEnum('inspection_status', ['DRAFT', 'IN_PROGRESS', 'COMPLETED', 'SIGNED']);

export const inspections = pgTable('inspections', {
  id: uuid('id').primaryKey().defaultRandom(),
  propertyId: uuid('property_id').notNull().references(() => properties.id),
  type: inspectionTypeEnum('type').notNull(),
  status: inspectionStatusEnum('status').notNull().default('DRAFT'),
  scheduledDate: timestamp('scheduled_date'),
  agentId: uuid('agent_id'),
  tenantId: uuid('tenant_id'),
  pdfUrl: text('pdf_url'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});
```

## Repository implementation (infrastructure)
```typescript
@Injectable()
export class DrizzleAttentionPointRepository implements IAttentionPointRepository {
  constructor(@Inject('DRIZZLE') private readonly db: DrizzleDB) {}

  async findById(id: string): Promise<AttentionPoint | null> {
    const row = await this.db.query.attentionPoints.findFirst({
      where: eq(attentionPoints.id, id),
      with: { reviews: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async save(point: AttentionPoint): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx.insert(attentionPoints).values(this.toPersistence(point))
        .onConflictDoUpdate({
          target: attentionPoints.id,
          set: this.toUpdateSet(point),
        });
    });
  }

  // Mapping methods : toDomain(), toPersistence(), toUpdateSet()
}
```

## Migrations
```bash
# Générer une migration
npx drizzle-kit generate

# Appliquer
npx drizzle-kit push

# Vérifier le statut
npx drizzle-kit check
```
