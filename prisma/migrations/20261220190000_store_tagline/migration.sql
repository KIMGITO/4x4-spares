-- Brand line under the footer logo (decision D-59). Empty hides it; the seed fills it on SAMPLE rows.
ALTER TABLE "store_settings" ADD COLUMN "tagline" TEXT NOT NULL DEFAULT '';
