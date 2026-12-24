import { z } from "zod";
import { orderMessageService } from "@carebora/core";
import { orderMessagesQuerySchema, sendOrderMessageSchema } from "@carebora/shared";
import { requireAuth } from "@/server/auth";
import { jsonOk, route } from "@/server/http";

type Context = { params: Promise<{ vendorOrderId: string }> };

/** Read one pharmacy's conversation with the client who placed the order. */
export const GET = route(async (req, { params }: Context) => {
  const auth = await requireAuth(req);
  const id = z.string().uuid().parse((await params).vendorOrderId);
  const query = orderMessagesQuerySchema.parse(Object.fromEntries(new URL(req.url).searchParams));
  return jsonOk(await orderMessageService.list(id, auth, query), 200, { "Cache-Control": "private, no-store" });
});

/** Send a message as the ordering client, the fulfilling pharmacy, or a Care Bora admin. */
export const POST = route(async (req, { params }: Context) => {
  const auth = await requireAuth(req);
  const id = z.string().uuid().parse((await params).vendorOrderId);
  const input = sendOrderMessageSchema.parse(await req.json());
  const message = await orderMessageService.send(id, auth, input);
  return jsonOk(message, 201);
});
