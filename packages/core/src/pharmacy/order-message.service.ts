import { db } from "@carebora/db";
import { ApiError, type OrderMessagesQuery, type SendOrderMessageInput } from "@carebora/shared";
import type { AccessClaims } from "../auth/tokens";
import { inAppNotifications } from "../notifications/inapp.service";

// Resolve both ends from the vendor order on every read and write. A pharmacy
// must never gain access to a sibling shipment from the same checkout.
async function conversation(id: string, auth: AccessClaims) {
  const shipment = await db.vendorOrder.findFirst({
    where: {
      id,
      ...(auth.role === "admin" ? {} : {
        OR: [
          { order: { patientId: auth.sub } },
          { organization: { type: "pharmacy", status: "approved", members: { some: { userId: auth.sub, isActive: true } } } },
        ],
      }),
    },
    select: {
      orderId: true, orgId: true,
      organization: { select: { name: true } },
      order: { select: { patientId: true, patient: { select: { fullName: true, isActive: true, deletedAt: true } } } },
    },
  });
  if (!shipment) throw ApiError.notFound("Order conversation not found");
  const { patient, patientId } = shipment.order;
  return {
    patientId, orgId: shipment.orgId, orderId: shipment.orderId,
    clientName: patient.fullName, pharmacyName: shipment.organization.name,
    // Admins and pharmacy staff can also make their own purchases.
    asClient: patientId === auth.sub,
    canSend: patient.isActive && !patient.deletedAt,
  };
}

export const orderMessageService = {
  async list(vendorOrderId: string, auth: AccessClaims, { limit, offset, before }: OrderMessagesQuery) {
    const { orderId, patientId, clientName, pharmacyName, asClient, canSend } = await conversation(vendorOrderId, auth);
    if (before) {
      const anchor = await db.vendorOrderMessage.findFirst({
        where: { id: before, vendorOrderId }, select: { id: true },
      });
      if (!anchor) throw ApiError.badRequest("Invalid message cursor");
    }
    const rows = await db.vendorOrderMessage.findMany({
      where: { vendorOrderId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      // Older app versions still send an offset. A cursor keeps history stable as replies arrive.
      ...(before ? { cursor: { id: before }, skip: 1 } : { skip: offset }),
      take: limit + 1,
    });
    return {
      orderId, clientName, pharmacyName, asClient, canSend, hasOlder: rows.length > limit,
      messages: rows.slice(0, limit).reverse().map(({ id, body, createdAt, senderId, fromAdmin }) => ({
        id, body, createdAt, mine: senderId === auth.sub,
        author: senderId === patientId ? clientName : fromAdmin ? "Care Bora team" : pharmacyName,
      })),
    };
  },

  async send(vendorOrderId: string, auth: AccessClaims, input: SendOrderMessageInput) {
    const { patientId, orgId, asClient, canSend } = await conversation(vendorOrderId, auth);
    if (!canSend) throw ApiError.conflict("This client account is no longer active.");
    const message = await db.vendorOrderMessage.create({
      data: { vendorOrderId, senderId: auth.sub, fromAdmin: !asClient && auth.role === "admin", body: input.body },
      select: { id: true },
    });
    void inAppNotifications.pharmacyOrderMessage({ vendorOrderId, patientId, orgId, asClient });
    return message;
  },
};
