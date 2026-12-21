-- CreateEnum
CREATE TYPE "order_status" AS ENUM ('awaiting_quote', 'awaiting_approval', 'awaiting_payment', 'paid', 'packed', 'shipped', 'arrived', 'cleared', 'out_for_delivery', 'delivered', 'declined', 'expired', 'cancelled');

-- CreateEnum
CREATE TYPE "payment_status" AS ENUM ('pending', 'succeeded', 'failed', 'flagged');

-- CreateEnum
CREATE TYPE "payment_channel" AS ENUM ('mpesa', 'card');

-- CreateEnum
CREATE TYPE "notification_channel" AS ENUM ('sms', 'email');

-- AlterTable
ALTER TABLE "store_settings" ADD COLUMN     "reply_hours" INTEGER;

-- CreateTable
CREATE TABLE "order" (
    "id" UUID NOT NULL,
    "seq" SERIAL NOT NULL,
    "request_id" UUID NOT NULL,
    "country_code" TEXT NOT NULL,
    "user_id" TEXT,
    "status" "order_status" NOT NULL,
    "ships_from_dubai" BOOLEAN NOT NULL,
    "contact_name" TEXT,
    "phone_number" TEXT,
    "email" TEXT,
    "address_details" TEXT,
    "landmark" TEXT,
    "zone_id" UUID,
    "zone_name" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "is_pickup" BOOLEAN NOT NULL DEFAULT false,
    "method_code" "shipping_method_code",
    "method_name" TEXT,
    "items_minor" INTEGER NOT NULL DEFAULT 0,
    "shipping_minor" INTEGER NOT NULL DEFAULT 0,
    "duty_vat_minor" INTEGER NOT NULL DEFAULT 0,
    "clearing_minor" INTEGER NOT NULL DEFAULT 0,
    "delivery_minor" INTEGER NOT NULL DEFAULT 0,
    "discount_minor" INTEGER NOT NULL DEFAULT 0,
    "total_minor" INTEGER NOT NULL DEFAULT 0,
    "chargeable_grams" INTEGER,
    "exchange_rate" DECIMAL(12,4),
    "price_held_until" TIMESTAMP(3),
    "arrives_from" DATE,
    "arrives_to" DATE,
    "legs" JSONB,
    "tracking_token" TEXT NOT NULL,
    "notify_sms" BOOLEAN NOT NULL DEFAULT true,
    "notify_email" BOOLEAN NOT NULL DEFAULT true,
    "needs_attention" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paid_at" TIMESTAMP(3),
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_line" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "product_id" UUID,
    "name" TEXT NOT NULL,
    "sku" TEXT,
    "href" TEXT,
    "image_url" TEXT,
    "quantity" INTEGER NOT NULL,
    "unit_price_minor" INTEGER,
    "stock_location" "stock_location" NOT NULL,
    "needs_quote" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "order_line_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_event" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "from_status" "order_status",
    "to_status" "order_status" NOT NULL,
    "note" TEXT,
    "actor_id" TEXT,
    "actor_name" TEXT,

    CONSTRAINT "order_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shipment" (
    "order_id" UUID NOT NULL,
    "carrier" TEXT,
    "tracking_number" TEXT,
    "weight_grams" INTEGER,
    "boxes" INTEGER,
    "delay_reason" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shipment_pkey" PRIMARY KEY ("order_id")
);

-- CreateTable
CREATE TABLE "quote" (
    "order_id" UUID NOT NULL,
    "seq" SERIAL NOT NULL,
    "token" TEXT NOT NULL,
    "note" TEXT,
    "sent_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "quote_pkey" PRIMARY KEY ("order_id")
);

-- CreateTable
CREATE TABLE "payment_attempt" (
    "id" UUID NOT NULL,
    "order_id" UUID NOT NULL,
    "reference" TEXT NOT NULL,
    "amount_minor" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'KES',
    "channel" "payment_channel" NOT NULL,
    "status" "payment_status" NOT NULL DEFAULT 'pending',
    "access_code" TEXT,
    "receipt" TEXT,
    "reason" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "settled_at" TIMESTAMP(3),

    CONSTRAINT "payment_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_event" (
    "key" TEXT NOT NULL,
    "reference" TEXT,
    "outcome" TEXT NOT NULL,
    "received_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_event_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "notification" (
    "id" UUID NOT NULL,
    "order_id" UUID,
    "channel" "notification_channel" NOT NULL,
    "recipient" TEXT NOT NULL,
    "subject" TEXT,
    "text" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sent_at" TIMESTAMP(3),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,

    CONSTRAINT "notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "part_request" (
    "id" UUID NOT NULL,
    "country_code" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "chassis" TEXT,
    "engine" TEXT,
    "part_name" TEXT NOT NULL,
    "part_number" TEXT,
    "notes" TEXT,
    "contact_name" TEXT NOT NULL,
    "phone_number" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "closed_at" TIMESTAMP(3),

    CONSTRAINT "part_request_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "part_request_photo" (
    "id" UUID NOT NULL,
    "request_id" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "part_request_photo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "order_seq_key" ON "order"("seq");

-- CreateIndex
CREATE UNIQUE INDEX "order_request_id_key" ON "order"("request_id");

-- CreateIndex
CREATE UNIQUE INDEX "order_tracking_token_key" ON "order"("tracking_token");

-- CreateIndex
CREATE INDEX "order_user_id_created_at_idx" ON "order"("user_id", "created_at");

-- CreateIndex
CREATE INDEX "order_status_idx" ON "order"("status");

-- CreateIndex
CREATE INDEX "order_line_order_id_idx" ON "order_line"("order_id");

-- CreateIndex
CREATE INDEX "order_event_order_id_at_idx" ON "order_event"("order_id", "at");

-- CreateIndex
CREATE UNIQUE INDEX "quote_seq_key" ON "quote"("seq");

-- CreateIndex
CREATE UNIQUE INDEX "quote_token_key" ON "quote"("token");

-- CreateIndex
CREATE INDEX "quote_expires_at_idx" ON "quote"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "payment_attempt_reference_key" ON "payment_attempt"("reference");

-- CreateIndex
CREATE INDEX "payment_attempt_order_id_idx" ON "payment_attempt"("order_id");

-- CreateIndex
CREATE INDEX "payment_attempt_status_created_at_idx" ON "payment_attempt"("status", "created_at");

-- CreateIndex
CREATE INDEX "notification_sent_at_created_at_idx" ON "notification"("sent_at", "created_at");

-- CreateIndex
CREATE INDEX "part_request_closed_at_created_at_idx" ON "part_request"("closed_at", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "part_request_photo_key_key" ON "part_request_photo"("key");

-- CreateIndex
CREATE INDEX "part_request_photo_request_id_idx" ON "part_request_photo"("request_id");

-- AddForeignKey
ALTER TABLE "order" ADD CONSTRAINT "order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_line" ADD CONSTRAINT "order_line_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_event" ADD CONSTRAINT "order_event_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shipment" ADD CONSTRAINT "shipment_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quote" ADD CONSTRAINT "quote_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payment_attempt" ADD CONSTRAINT "payment_attempt_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notification" ADD CONSTRAINT "notification_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "part_request_photo" ADD CONSTRAINT "part_request_photo_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "part_request"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- One open payment per order: two tabs or a double click cannot start two.
CREATE UNIQUE INDEX "payment_attempt_one_pending_per_order" ON "payment_attempt"("order_id") WHERE "status" = 'pending';

-- Order and quote numbers start above zero, so the first customer does not get "4PC-1".
ALTER SEQUENCE "order_seq_seq" RESTART WITH 10001;
ALTER SEQUENCE "quote_seq_seq" RESTART WITH 2001;
