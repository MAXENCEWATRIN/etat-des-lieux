CREATE TABLE "element_natures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50) NOT NULL,
	"label" varchar(100) NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "element_natures_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "element_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"element_id" uuid NOT NULL,
	"storage_url" text NOT NULL,
	"thumbnail_url" text,
	"file_size" bigint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "element_types" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nature_id" uuid NOT NULL,
	"code" varchar(100) NOT NULL,
	"label" varchar(150) NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "elements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inspection_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"nature_id" uuid NOT NULL,
	"type_id" uuid NOT NULL,
	"condition" varchar(20) DEFAULT 'NON_VERIFIE' NOT NULL,
	"description" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "properties" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"address_street" varchar(255) NOT NULL,
	"address_city" varchar(100) NOT NULL,
	"address_postal_code" varchar(20) NOT NULL,
	"address_country" varchar(100) DEFAULT 'France' NOT NULL,
	"property_type" varchar(50) NOT NULL,
	"surface_m2" integer,
	"owner_id" uuid,
	"room_configs" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inspections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"type" varchar(20) NOT NULL,
	"status" varchar(20) DEFAULT 'IN_PROGRESS' NOT NULL,
	"scheduled_date" date,
	"agent_id" uuid,
	"tenant_id" uuid,
	"pdf_url" text,
	"global_summary" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rooms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inspection_id" uuid NOT NULL,
	"name" varchar(100) NOT NULL,
	"order_index" integer DEFAULT 0 NOT NULL,
	"status" varchar(20) DEFAULT 'OPEN' NOT NULL,
	"consolidation_text" text,
	"enriched_consolidation_text" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photos360" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"room_id" uuid NOT NULL,
	"storage_url" text NOT NULL,
	"thumbnail_url" text,
	"captured_at" timestamp with time zone DEFAULT now() NOT NULL,
	"file_size" bigint,
	"exif_data" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "room_descriptions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inspection_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"room_name" varchar(100) NOT NULL,
	"raw_transcription" text NOT NULL,
	"improved_transcription" text,
	"order_index" integer DEFAULT 0 NOT NULL,
	"audio_duration_seconds" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "element_photos" ADD CONSTRAINT "element_photos_element_id_elements_id_fk" FOREIGN KEY ("element_id") REFERENCES "public"."elements"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "element_types" ADD CONSTRAINT "element_types_nature_id_element_natures_id_fk" FOREIGN KEY ("nature_id") REFERENCES "public"."element_natures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_inspection_id_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_nature_id_element_natures_id_fk" FOREIGN KEY ("nature_id") REFERENCES "public"."element_natures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "elements" ADD CONSTRAINT "elements_type_id_element_types_id_fk" FOREIGN KEY ("type_id") REFERENCES "public"."element_types"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inspections" ADD CONSTRAINT "inspections_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rooms" ADD CONSTRAINT "rooms_inspection_id_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos360" ADD CONSTRAINT "photos360_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_descriptions" ADD CONSTRAINT "room_descriptions_inspection_id_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "room_descriptions" ADD CONSTRAINT "room_descriptions_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "element_types_nature_id_code_idx" ON "element_types" USING btree ("nature_id","code");--> statement-breakpoint
CREATE INDEX "elements_inspection_id_room_id_idx" ON "elements" USING btree ("inspection_id","room_id");--> statement-breakpoint
CREATE INDEX "inspections_property_id_idx" ON "inspections" USING btree ("property_id");--> statement-breakpoint
CREATE INDEX "inspections_agent_id_idx" ON "inspections" USING btree ("agent_id");--> statement-breakpoint
CREATE INDEX "room_descriptions_inspection_id_idx" ON "room_descriptions" USING btree ("inspection_id");--> statement-breakpoint
CREATE INDEX "room_descriptions_room_id_idx" ON "room_descriptions" USING btree ("room_id");