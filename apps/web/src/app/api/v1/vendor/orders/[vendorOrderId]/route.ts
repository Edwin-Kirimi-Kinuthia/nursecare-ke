import { z } from "zod";
import { route, jsonOk } from "@/server/http";
import { requireOrgMember } from "@/server/auth";
import { patchVendorOrderSchema } from "@carebora/shared";
import { orderService } from "@carebora/core";

/** PATCH /api/v1/vendor/orders/:vendorOrderId — advance fulfilment status, or cancel. */
export const PATCH = route(async (req, { params }: { params: Promise<{ vendorOrderId: string }> }) => {
  const vendorOrderId = z.string().uuid().parse((await params).vendorOrderId);
  const auth = await requireOrgMember(req, { vendorOrderId, roles: ["owner", "manager", "staff"], orgType: "pharmacy" });
  const input = patchVendorOrderSchema.parse(await req.json());
  const vendorOrder = await orderService.patchVendorOrder(auth.orgId, vendorOrderId, input, auth.sub);
  return jsonOk(vendorOrder);
});

/** GET /api/v1/vendor/orders/:vendorOrderId — only this pharmacy's order. */
export const GET = route(async (req, { params }: { params: Promise<{ vendorOrderId: string }> }) => {
  const id = z.string().uuid().parse((await params).vendorOrderId);
  const auth = await requireOrgMember(req, { vendorOrderId: id, orgType: "pharmacy" });
  return jsonOk(await orderService.getForOrg(auth.orgId, id, auth.sub));
});
