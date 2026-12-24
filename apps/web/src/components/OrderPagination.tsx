"use client";
import { useSearchParams } from "next/navigation";
import { vendorOrdersQuerySchema, orderStatusLabel } from "@carebora/shared";

const statuses = vendorOrdersQuerySchema.shape.status.unwrap().options;

export function useOrderStatusFilter() {
  const value = useSearchParams().get("status");
  return statuses.find(status => status === value);
}

export function OrderStatusFilter({ onChange }: { onChange: () => void }) {
  const status = useOrderStatusFilter();
  return (
    <label className="mb-3 mr-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium">
      Order status
      <select className="rounded-lg border border-slate-300 bg-white p-2" value={status ?? ""} onChange={e => {
        const url = new URL(window.location.href);
        if (e.target.value) url.searchParams.set("status", e.target.value);
        else url.searchParams.delete("status");
        window.history.replaceState(null, "", url);
        onChange();
      }}>
        <option value="">All orders</option>
        {statuses.map(value => <option key={value} value={value}>{orderStatusLabel(value)}</option>)}
      </select>
    </label>
  );
}

export default function OrderPagination({ page, total, onChange, size = 50 }: { page: number; total: number; onChange: (page: number) => void; size?: number }) {
  if (!total) return null;
  return <nav aria-label="Order pages" className="my-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span>{page*size+1}–{Math.min((page+1)*size,total)} of {total} orders</span><div className="flex gap-2"><button className="button-secondary" disabled={page===0} onClick={()=>onChange(page-1)}>Previous orders</button><button className="button-secondary" disabled={(page+1)*size>=total} onClick={()=>onChange(page+1)}>Older orders</button></div></nav>;
}
