import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE_DB } from '../drizzle/drizzle.module';
import * as schema from '../drizzle/schema';
import { IPropertyRepository, Property } from '../../../domain/repositories';
import { PropertyId } from '../../../domain/identifiers';
import { PropertyAddress } from '../../../domain/value-objects';

@Injectable()
export class DrizzlePropertyRepository implements IPropertyRepository {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async findById(id: PropertyId): Promise<Property | null> {
    const rows = await this.db
      .select()
      .from(schema.properties)
      .where(eq(schema.properties.id, id.value))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    return this.toDomain(rows[0]);
  }

  async findAll(): Promise<Property[]> {
    const rows = await this.db.select().from(schema.properties);
    return rows.map((row) => this.toDomain(row));
  }

  async save(property: Property): Promise<void> {
    const data = this.toPersistence(property);

    await this.db
      .insert(schema.properties)
      .values(data)
      .onConflictDoUpdate({
        target: schema.properties.id,
        set: {
          ...data,
          updatedAt: new Date(),
        },
      });
  }

  async delete(id: PropertyId): Promise<boolean> {
    const result = await this.db
      .delete(schema.properties)
      .where(eq(schema.properties.id, id.value));

    return (result.rowCount ?? 0) > 0;
  }

  private toDomain(row: typeof schema.properties.$inferSelect): Property {
    return {
      id: PropertyId.fromString(row.id),
      address: PropertyAddress.create(
        row.addressStreet,
        row.addressCity,
        row.addressPostalCode,
        row.addressCountry,
      ),
      propertyType: row.propertyType,
      surfaceM2: row.surfaceM2,
      ownerId: row.ownerId,
      roomConfigs: row.roomConfigs ?? [],
      isFurnished: row.isFurnished,
      floor: row.floor ?? null,
      apartmentNumber: row.apartmentNumber ?? null,
      digicode: row.digicode ?? null,
      buildingNumber: row.buildingNumber ?? null,
      ownerName: row.ownerName ?? null,
      energyInfo: row.energyInfo ?? null,
      keySets: row.keySets ?? [],
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private toPersistence(property: Property): typeof schema.properties.$inferInsert {
    return {
      id: property.id.value,
      addressStreet: property.address.street,
      addressCity: property.address.city,
      addressPostalCode: property.address.postalCode,
      addressCountry: property.address.country,
      propertyType: property.propertyType,
      surfaceM2: property.surfaceM2,
      ownerId: property.ownerId,
      roomConfigs: property.roomConfigs,
      isFurnished: property.isFurnished,
      floor: property.floor,
      apartmentNumber: property.apartmentNumber,
      digicode: property.digicode,
      buildingNumber: property.buildingNumber,
      ownerName: property.ownerName,
      energyInfo: property.energyInfo,
      keySets: property.keySets,
      createdAt: property.createdAt,
      updatedAt: property.updatedAt,
    };
  }
}
