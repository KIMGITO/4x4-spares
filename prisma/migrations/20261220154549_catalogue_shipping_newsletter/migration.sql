-- CreateEnum
CREATE TYPE "product_kind" AS ENUM ('part', 'device');

-- CreateEnum
CREATE TYPE "product_condition" AS ENUM ('new_genuine', 'new_aftermarket', 'used_tested', 'new_device', 'ex_uk');

-- CreateEnum
CREATE TYPE "device_type" AS ENUM ('laptop', 'phone', 'tablet', 'accessory');

-- CreateEnum
CREATE TYPE "stock_location" AS ENUM ('nairobi', 'dubai');

-- CreateEnum
CREATE TYPE "product_label" AS ENUM ('genuine', 'best_seller', 'pair', 'new_arrival');

-- CreateEnum
CREATE TYPE "shipping_method_code" AS ENUM ('air_express', 'air_economy', 'sea_freight', 'nairobi_stock');

-- CreateEnum
CREATE TYPE "rate_basis" AS ENUM ('per_kg', 'per_cbm', 'local_only');

-- CreateTable
CREATE TABLE "category" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "product_kind" NOT NULL,
    "parent_id" UUID,
    "image_url" TEXT,
    "show_in_nav" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "duty_rate_id" UUID,
    "seo_title" TEXT,
    "seo_description" TEXT,

    CONSTRAINT "category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "family" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year_from" INTEGER NOT NULL,
    "year_to" INTEGER NOT NULL,
    "chassis_codes" TEXT[],
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "intro" TEXT,

    CONSTRAINT "vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "kind" "product_kind" NOT NULL,
    "category_id" UUID NOT NULL,
    "brand" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "summary" TEXT,
    "description" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "oem_number" TEXT,
    "oem_search" TEXT,
    "price_minor" INTEGER NOT NULL,
    "compare_at_minor" INTEGER,
    "cost_minor" INTEGER,
    "unit_label" TEXT,
    "condition" "product_condition" NOT NULL,
    "device_type" "device_type",
    "ram_gb" INTEGER,
    "storage_gb" INTEGER,
    "warranty_months" INTEGER,
    "label" "product_label",
    "stock_location" "stock_location" NOT NULL,
    "stock_qty" INTEGER NOT NULL DEFAULT 0,
    "low_stock_at" INTEGER NOT NULL DEFAULT 3,
    "weight_grams" INTEGER,
    "length_mm" INTEGER,
    "width_mm" INTEGER,
    "height_mm" INTEGER,
    "quote_required" BOOLEAN NOT NULL DEFAULT false,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "countries" TEXT[] DEFAULT ARRAY['ke']::TEXT[],
    "seo_title" TEXT,
    "seo_description" TEXT,
    "is_sample" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_image" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_image_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "product_spec" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_spec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitment" (
    "product_id" UUID NOT NULL,
    "vehicle_id" UUID NOT NULL,
    "year_from" INTEGER NOT NULL,
    "year_to" INTEGER NOT NULL,

    CONSTRAINT "fitment_pkey" PRIMARY KEY ("product_id","vehicle_id")
);

-- CreateTable
CREATE TABLE "shipping_settings" (
    "country_code" TEXT NOT NULL,
    "volumetric_divisor" INTEGER NOT NULL,
    "clearing_fee_minor" INTEGER NOT NULL,
    "handling_bp" INTEGER NOT NULL,
    "exchange_rate" DECIMAL(12,4) NOT NULL,
    "exchange_rate_at" TIMESTAMP(3) NOT NULL,
    "price_lock_minutes" INTEGER NOT NULL,
    "no_weight_means_quote" BOOLEAN NOT NULL DEFAULT true,
    "dispatch_days_min" INTEGER NOT NULL,
    "dispatch_days_max" INTEGER NOT NULL,
    "clearing_days_min" INTEGER NOT NULL,
    "clearing_days_max" INTEGER NOT NULL,
    "skip_sundays_holidays" BOOLEAN NOT NULL DEFAULT true,
    "is_sample" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipping_settings_pkey" PRIMARY KEY ("country_code")
);

-- CreateTable
CREATE TABLE "shipping_method" (
    "id" UUID NOT NULL,
    "country_code" TEXT NOT NULL,
    "code" "shipping_method_code" NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "rate_basis" "rate_basis" NOT NULL,
    "rate_minor" INTEGER NOT NULL DEFAULT 0,
    "min_charge_minor" INTEGER NOT NULL DEFAULT 0,
    "transit_days_min" INTEGER NOT NULL,
    "transit_days_max" INTEGER NOT NULL,
    "weight_limit_grams" INTEGER,
    "recommended" BOOLEAN NOT NULL DEFAULT false,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "shipping_method_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "duty_rate" (
    "id" UUID NOT NULL,
    "country_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "duty_bp" INTEGER NOT NULL,
    "vat_bp" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "duty_rate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "delivery_zone" (
    "id" UUID NOT NULL,
    "country_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "towns" TEXT[],
    "fee_minor" INTEGER NOT NULL,
    "days_min" INTEGER NOT NULL,
    "days_max" INTEGER NOT NULL,
    "time_label" TEXT NOT NULL,
    "is_pickup" BOOLEAN NOT NULL DEFAULT false,
    "pickup_point" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "delivery_zone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "holiday" (
    "country_code" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "holiday_pkey" PRIMARY KEY ("country_code","date")
);

-- CreateTable
CREATE TABLE "newsletter_subscriber" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "country_code" TEXT NOT NULL,
    "consent_text" TEXT NOT NULL,
    "consent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMP(3),
    "token_hash" TEXT,
    "unsubscribed_at" TIMESTAMP(3),
    "ip_address" TEXT,

    CONSTRAINT "newsletter_subscriber_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "category_slug_key" ON "category"("slug");

-- CreateIndex
CREATE INDEX "category_parent_id_idx" ON "category"("parent_id");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_slug_key" ON "vehicle"("slug");

-- CreateIndex
CREATE INDEX "vehicle_make_idx" ON "vehicle"("make");

-- CreateIndex
CREATE UNIQUE INDEX "product_slug_key" ON "product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "product_sku_key" ON "product"("sku");

-- CreateIndex
CREATE INDEX "product_category_id_idx" ON "product"("category_id");

-- CreateIndex
CREATE INDEX "product_kind_hidden_idx" ON "product"("kind", "hidden");

-- CreateIndex
CREATE INDEX "product_oem_search_idx" ON "product"("oem_search");

-- CreateIndex
CREATE INDEX "product_image_product_id_idx" ON "product_image"("product_id");

-- CreateIndex
CREATE INDEX "product_spec_product_id_idx" ON "product_spec"("product_id");

-- CreateIndex
CREATE INDEX "fitment_vehicle_id_idx" ON "fitment"("vehicle_id");

-- CreateIndex
CREATE UNIQUE INDEX "shipping_method_country_code_code_key" ON "shipping_method"("country_code", "code");

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscriber_email_key" ON "newsletter_subscriber"("email");

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscriber_token_hash_key" ON "newsletter_subscriber"("token_hash");

-- AddForeignKey
ALTER TABLE "category" ADD CONSTRAINT "category_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "category" ADD CONSTRAINT "category_duty_rate_id_fkey" FOREIGN KEY ("duty_rate_id") REFERENCES "duty_rate"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product" ADD CONSTRAINT "product_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_image" ADD CONSTRAINT "product_image_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_spec" ADD CONSTRAINT "product_spec_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitment" ADD CONSTRAINT "fitment_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitment" ADD CONSTRAINT "fitment_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "vehicle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
