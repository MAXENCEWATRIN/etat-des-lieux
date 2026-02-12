import { pgTable, uuid, varchar, integer, timestamp, jsonb } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { inspections } from './inspections.schema';
import { attentionPoints } from './attention-points.schema';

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
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const propertiesRelations = relations(properties, ({ many }) => ({
  inspections: many(inspections),
  attentionPoints: many(attentionPoints),
}));
