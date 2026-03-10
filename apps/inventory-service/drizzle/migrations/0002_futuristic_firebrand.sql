CREATE TABLE "furniture_assessments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"furniture_item_id" uuid NOT NULL,
	"inspection_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"observed_quantity" integer DEFAULT 0 NOT NULL,
	"condition" varchar(20) DEFAULT 'NON_VERIFIE' NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "furniture_catalog_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"code" varchar(100) NOT NULL,
	"label" varchar(150) NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "furniture_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50) NOT NULL,
	"label" varchar(100) NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "furniture_categories_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "property_furniture_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"property_id" uuid NOT NULL,
	"room_type" varchar(50) NOT NULL,
	"room_index" integer DEFAULT 0 NOT NULL,
	"catalog_item_id" uuid,
	"custom_label" varchar(150),
	"expected_quantity" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "signature_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"inspection_id" uuid NOT NULL,
	"status" varchar(30) NOT NULL,
	"mode" varchar(20) NOT NULL,
	"document_sha256" varchar(64) NOT NULL,
	"pdf_storage_key" text NOT NULL,
	"signed_pdf_storage_key" text,
	"agent_proof" jsonb,
	"signers" jsonb NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"completed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancellation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "properties" ADD COLUMN "is_furnished" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "inspections" ADD COLUMN "tenant_email" varchar(255);--> statement-breakpoint
ALTER TABLE "inspections" ADD COLUMN "signed_pdf_url" text;--> statement-breakpoint
ALTER TABLE "furniture_assessments" ADD CONSTRAINT "furniture_assessments_furniture_item_id_property_furniture_items_id_fk" FOREIGN KEY ("furniture_item_id") REFERENCES "public"."property_furniture_items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "furniture_assessments" ADD CONSTRAINT "furniture_assessments_inspection_id_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "furniture_assessments" ADD CONSTRAINT "furniture_assessments_room_id_rooms_id_fk" FOREIGN KEY ("room_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "furniture_catalog_items" ADD CONSTRAINT "furniture_catalog_items_category_id_furniture_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."furniture_categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_furniture_items" ADD CONSTRAINT "property_furniture_items_property_id_properties_id_fk" FOREIGN KEY ("property_id") REFERENCES "public"."properties"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "property_furniture_items" ADD CONSTRAINT "property_furniture_items_catalog_item_id_furniture_catalog_items_id_fk" FOREIGN KEY ("catalog_item_id") REFERENCES "public"."furniture_catalog_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "signature_requests" ADD CONSTRAINT "signature_requests_inspection_id_inspections_id_fk" FOREIGN KEY ("inspection_id") REFERENCES "public"."inspections"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "furniture_assessments_item_inspection_idx" ON "furniture_assessments" USING btree ("furniture_item_id","inspection_id");--> statement-breakpoint
CREATE UNIQUE INDEX "furniture_catalog_items_category_id_code_idx" ON "furniture_catalog_items" USING btree ("category_id","code");--> statement-breakpoint
CREATE INDEX "property_furniture_items_property_room_idx" ON "property_furniture_items" USING btree ("property_id","room_type","room_index");--> statement-breakpoint
CREATE INDEX "signature_requests_inspection_id_idx" ON "signature_requests" USING btree ("inspection_id");--> statement-breakpoint
CREATE INDEX "signature_requests_status_idx" ON "signature_requests" USING btree ("status");