CREATE TYPE "public"."event_status" AS ENUM('pending', 'published');--> statement-breakpoint
ALTER TABLE "events" ADD COLUMN "status" "event_status" DEFAULT 'published' NOT NULL;