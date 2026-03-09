ALTER TABLE "properties" ADD COLUMN "floor" varchar(20);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "apartment_number" varchar(20);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "digicode" varchar(50);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "building_number" varchar(20);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "owner_name" varchar(100);--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "energy_info" jsonb;--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "key_sets" jsonb DEFAULT '[]'::jsonb;--> statement-breakpoint
ALTER TABLE "inspections" ADD COLUMN "tenant_first_name" varchar(100);--> statement-breakpoint
ALTER TABLE "inspections" ADD COLUMN "tenant_last_name" varchar(100);