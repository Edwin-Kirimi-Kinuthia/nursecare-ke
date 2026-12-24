import { useEffect, useState } from "react";
import { AppState, View } from "react-native";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import { isAccessError } from "@carebora/shared";
import { SignInPrompt } from "@/features/SignInPrompt";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { dayTime } from "@/lib/format";
import { errorMessage, useAsync } from "@/lib/useAsync";
import { Button } from "@/ui/Button";
import { Field } from "@/ui/Field";
import { Screen } from "@/ui/Screen";
import { Text } from "@/ui/Text";
import { Banner, Loading } from "@/ui/parts";
import { useTheme } from "@/ui/theme";

export default function OrderMessagesScreen() {
  const { vendorOrderId } = useLocalSearchParams<{ vendorOrderId: string }>();
  const { user } = useAuth();
  if (!user) return <Screen><SignInPrompt title="Sign in to read your messages" hint="Your order conversation will appear here." /></Screen>;
  return <Conversation key={`${user.id}:${vendorOrderId}`} id={vendorOrderId} admin={user.role === "admin"} />;
}

function Conversation({ id, admin }: { id: string; admin: boolean }) {
  const t = useTheme();
  const focused = useIsFocused();
  const [cursors, setCursors] = useState<string[]>([]);
  const before = cursors.at(-1);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const { data, reload, loading, error } = useAsync(() => api.getOrderMessages(id, before), [id, before]);
  const oldest = data?.messages[0]?.id;

  useEffect(() => {
    if (!focused) return;
    const timer = setInterval(() => { if (AppState.currentState === "active") void reload(); }, 10000);
    return () => clearInterval(timer);
  }, [focused, reload]);

  async function send() {
    if (sending || !body.trim()) return;
    setSending(true);
    setSendError("");
    try {
      await api.sendOrderMessage(id, { body: body.trim() });
      setBody("");
      await reload();
    } catch (err) {
      setSendError(errorMessage(err));
      if (isAccessError(err)) await reload();
    } finally { setSending(false); }
  }

  if (error && !data) return <Screen><Banner tone="danger">{error}</Banner><Button title="Retry" onPress={reload} /></Screen>;
  if (loading || !data) return <Loading />;
  return (
    <Screen onRefresh={reload} refreshing={false}>
      {error && <Banner tone="warn">Could not refresh messages. {error}</Banner>}
      <View style={{ gap: 6 }}>
        <Text variant="label" tone="primary" accessibilityRole="link"
          onPress={() => router.push(admin || data.asClient ? `/orders/${data.orderId}` : `/vendor/orders/${id}` as never)}>
          Order #{data.orderId.slice(0, 8).toUpperCase()} ↗
        </Text>
        <Text variant="heading">{data.asClient ? data.pharmacyName : data.clientName}</Text>
        <Text tone="muted">Shared with {data.asClient ? "this pharmacy" : `the client, ${data.pharmacyName}`} and Care Bora admins.</Text>
      </View>
      {!data.canSend ? <Banner>This client account is no longer active.</Banner> : before ?
        <Button title="Return to latest messages" variant="secondary" onPress={() => setCursors([])} /> :
        <>
          <Field label="Message" placeholder="Write a message about this order" value={body}
            onChangeText={setBody} multiline maxLength={2000} editable={!sending}
            style={{ minHeight: 90, paddingVertical: 12, textAlignVertical: "top" }} />
          {sendError && <Banner tone="danger">{sendError}</Banner>}
          <Button title="Send message" onPress={send} loading={sending} disabled={!body.trim()} />
        </>}
      {before && <Button title="Newer messages" variant="secondary" onPress={() => setCursors(cursors.slice(0, -1))} />}
      <Text variant="label" tone="muted">{data.messages.length ? "Newest first" : "No messages yet."}</Text>
      {[...data.messages].reverse().map(m => (
        <View key={m.id} style={{ alignSelf: m.mine ? "flex-end" : "flex-start", maxWidth: "90%", padding: 12,
          gap: 4, borderRadius: 12, backgroundColor: m.mine ? t.primarySoft : t.surface }}>
          <Text variant="label" tone="primary">{m.mine ? "You" : m.author}</Text>
          <Text selectable>{m.body}</Text>
          <Text variant="caption" tone="muted">{dayTime(m.createdAt)}</Text>
        </View>
      ))}
      {data.hasOlder && oldest && <Button title="Older messages" variant="secondary" disabled={sending} onPress={() => setCursors([...cursors, oldest])} />}
    </Screen>
  );
}
