import Link from "next/link";
import { MessageSquare, UserRound } from "lucide-react";
import type { OrderClient } from "@carebora/api-client";

export function OrderClientDetails({ order }: { order: { patient: OrderClient; phoneNumber: string } }) {
  const { patient, phoneNumber } = order;
  return (
    <section aria-label="Client details" className="relative my-3 flex min-w-0 items-start gap-3 rounded-xl bg-teal-50 p-3 text-sm text-slate-700 [overflow-wrap:anywhere]">
      <UserRound className="mt-0.5 size-5 shrink-0 text-teal-800" aria-hidden />
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">Ordered by</p>
        <p className="text-base font-bold text-slate-900">{patient.fullName}</p>
        {patient.phone && <p>Account phone <span className="font-medium">{patient.phone}</span></p>}
        {patient.email && !patient.email.endsWith("@deleted.invalid") && <p>{patient.email}</p>}
        <p>Checkout phone <span className="font-medium">{phoneNumber}</span></p>
      </div>
    </section>
  );
}

export function OrderMessageLink({ vendorOrderId, asClient = false }: { vendorOrderId: string; asClient?: boolean }) {
  return (
    <Link href={`/orders/messages/${vendorOrderId}`} prefetch={false}
      className="relative my-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-teal-200 bg-white px-4 text-sm font-semibold text-teal-800 hover:bg-teal-50">
      <MessageSquare className="size-4" aria-hidden />
      {asClient ? "Message pharmacy" : "Message client"}
    </Link>
  );
}
