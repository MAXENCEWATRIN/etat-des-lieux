import { pgTable, uuid, varchar, integer, timestamp, jsonb, boolean } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';
import type { EnergyInfo, KeySet } from '../../../../domain/repositories';

export const properties = pgTable('properties', {
  id: uuid('id').primaryKey().defaultRandom(),
  addressStreet: varchar('address_street', { length: 255 }).notNull(),
  addressCity: varchar('address_city', { length: 100 }).notNull(),
  addressPostalCode: varchar('address_postal_code', { length: 20 }).notNull(),
  addressCountry: varchar('address_country', { length: 100 }).notNull().default('France'),
  propertyType: varchar('property_type', { length: 50 }).notNull(),
  surfaceM2: integer('surface_m2'),
  ownerId: uuid('owner_id'),
  roomConfigs: jsonb('room_configs').$type<{ type: string; count: number }[]>().default([]),
  floor: varchar('floor', { length: 20 }),
  apartmentNumber: varchar('apartment_number', { length: 20 }),
  digicode: varchar('digicode', { length: 50 }),
  buildingNumber: varchar('building_number', { length: 20 }),
  ownerName: varchar('owner_name', { length: 100 }),
  energyInfo: jsonb('energy_info').$type<EnergyInfo>(),
  keySets: jsonb('key_sets').$type<KeySet[]>().default([]),
  isFurnished: boolean('is_furnished').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const propertiesRelations = relations(properties, ({ many }) => ({
  inspections: many(inspections),
}));
