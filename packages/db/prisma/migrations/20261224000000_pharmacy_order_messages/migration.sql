CREATE TABLE "vendor_order_messages" (
  "id" UUID NOT NULL,
  "vendor_order_id" UUID NOT NULL,
  "sender_id" UUID NOT NULL,
  "from_admin" BOOLEAN NOT NULL,
  "body" VARCHAR(2000) NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "vendor_order_messages_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "vendor_order_messages_vendor_order_id_fkey" FOREIGN KEY ("vendor_order_id")
    REFERENCES "vendor_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "vendor_order_messages_sender_id_fkey" FOREIGN KEY ("sender_id")
    REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "vendor_order_messages_vendor_order_id_created_at_id_idx"
  ON "vendor_order_messages"("vendor_order_id", "created_at", "id");
CREATE INDEX "vendor_order_messages_sender_id_idx" ON "vendor_order_messages"("sender_id");
