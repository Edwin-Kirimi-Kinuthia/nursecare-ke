import { View } from "react-native";
import { orderStatusLabel, vendorOrdersQuerySchema, type VendorOrdersQuery } from "@carebora/shared";
import { Select } from "@/ui/Select";
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";
export type OrderFilter = NonNullable<VendorOrdersQuery["status"]> | "";
const options = [
  { value: "" as const, label: "All orders" },
  ...vendorOrdersQuerySchema.shape.status.unwrap().options.map(value => ({ value, label: orderStatusLabel(value) })),
];

export function OrderStatusFilter({ value, onChange }: { value: OrderFilter; onChange: (value: OrderFilter) => void }) {
  return <Select label="Order status" value={value} options={options} onChange={onChange} compact />;
}

export function OrderPagination({ page, total, onChange, size = 50 }: { page:number; total:number; onChange:(page:number)=>void; size?:number }) {
  if (!total) return null;
  return <View style={{gap:8}}><Text variant="caption" tone="muted">{page*size+1}–{Math.min((page+1)*size,total)} of {total} orders</Text><View style={{flexDirection:"row",gap:8}}><Button title="Previous orders" variant="secondary" size="sm" disabled={page===0} onPress={()=>onChange(page-1)} /><Button title="Older orders" variant="secondary" size="sm" disabled={(page+1)*size>=total} onPress={()=>onChange(page+1)} /></View></View>;
}
