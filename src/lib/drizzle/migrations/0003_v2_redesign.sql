DROP TABLE "collaborators" CASCADE;--> statement-breakpoint
ALTER TABLE "entries" DROP CONSTRAINT "entries_category_id_categories_id_fk";
--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "entries" ALTER COLUMN "category_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "entries" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "entries" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "updated_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "entries" ADD COLUMN "excerpt" text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Backfill previews for existing rows (new rows get them from the app on write).
UPDATE "entries" SET "excerpt" = left(btrim(regexp_replace(regexp_replace(coalesce("content", ''), '<[^>]+>', ' ', 'g'), '\s+', ' ', 'g')), 200);--> statement-breakpoint
ALTER TABLE "entries" ADD COLUMN "search" "tsvector" GENERATED ALWAYS AS (setweight(to_tsvector('simple', coalesce(title, '')), 'A') || setweight(to_tsvector('simple', regexp_replace(coalesce(content, ''), '<[^>]+>', ' ', 'g')), 'B')) STORED;--> statement-breakpoint
ALTER TABLE "entries" ADD CONSTRAINT "entries_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "categories_user_id_idx" ON "categories" USING btree ("user_id");--> statement-breakpoint
-- Rename case-insensitive duplicates ("Notes", "notes" -> "notes (2)") so the unique index can be built.
UPDATE "categories" c SET "name" = c."name" || ' (' || d.rn || ')' FROM (SELECT "id", row_number() OVER (PARTITION BY "user_id", lower("name") ORDER BY "created_at", "id") AS rn FROM "categories") d WHERE c."id" = d."id" AND d.rn > 1;--> statement-breakpoint
CREATE UNIQUE INDEX "categories_user_id_name_unique" ON "categories" USING btree ("user_id",lower("name"));--> statement-breakpoint
CREATE INDEX "entries_user_id_updated_at_idx" ON "entries" USING btree ("user_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "entries_category_id_idx" ON "entries" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "entries_search_idx" ON "entries" USING gin ("search");