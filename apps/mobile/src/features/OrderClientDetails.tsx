import { View } from "react-native";
import { router } from "expo-router";
import { MessageSquare } from "lucide-react-native";
import type { OrderClient } from "@carebora/api-client";
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";
import { useTheme } from "@/ui/theme";

export function OrderClientDetails({ order }: { order: { patient: OrderClient; phoneNumber: string } }) {
  const t = useTheme();
  const { patient, phoneNumber } = order;
  return (
    <View style={{ gap: 4, borderRadius: 12, padding: 12, backgroundColor: t.primarySoft }}>
      <Text variant="label" tone="primary">Ordered by</Text>
      <Text variant="subheading" selectable>{patient.fullName}</Text>
      {patient.phone && <Text selectable>Account phone {patient.phone}</Text>}
      {patient.email && !patient.email.endsWith("@deleted.invalid") && <Text selectable>{patient.email}</Text>}
      <Text selectable>Checkout phone {phoneNumber}</Text>
    </View>
  );
}

export function OrderMessageButton({ vendorOrderId, asClient = false }: { vendorOrderId: string; asClient?: boolean }) {
  const t = useTheme();
  return (
    <Button variant="secondary" title={asClient ? "Message pharmacy" : "Message client"}
      icon={<MessageSquare size={18} color={t.primarySoftText} style={{ marginRight: 8 }} />}
      onPress={() => router.push({ pathname: "/orders/messages/[vendorOrderId]", params: { vendorOrderId } } as never)} />
  );
}
