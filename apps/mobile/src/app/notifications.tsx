import { useState } from "react";
import { Pressable, View } from "react-native";
import { router } from "expo-router";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SignInPrompt } from "@/features/SignInPrompt";
import { errorMessage, useAsync } from "@/lib/useAsync";
import { timeAgo } from "@/lib/format";
import { routeForLink } from "@/lib/push";
import { Screen, Card } from "@/ui/Screen";
import { Button } from "@/ui/Button";
import { Text } from "@/ui/Text";
import { Banner, Empty, Loading } from "@/ui/parts";
import { useTheme } from "@/ui/theme";

export default function NotificationsScreen() {
  const { user } = useAuth();
  if (!user) return <Screen><SignInPrompt title="Sign in to view notifications" hint="Your updates will appear here." /></Screen>;
  return <NotificationList key={user.id} />;
}

function NotificationList() {
  const t = useTheme();
  const list = useAsync(() => api.listNotifications(), []);
  const items = list.data?.notifications ?? [];
  const [readError, setReadError] = useState("");

  async function markRead(id?: string) {
    setReadError("");
    try {
      if (id) await api.markNotificationRead(id);
      else await api.markAllNotificationsRead();
      await list.reload();
    } catch (err) {
      setReadError(errorMessage(err, "Could not mark notifications as read."));
    }
  }

  function open(id: string, link: string | null, read: boolean) {
    const to = routeForLink(link);
    if (to) router.push(to as never);
    if (!read) void markRead(id);
  }

  return (
    <Screen onRefresh={list.reload} refreshing={list.refreshing}>
      {list.error && <Banner tone="danger">{list.error}</Banner>}
      {readError && <Banner tone="danger">{readError}</Banner>}
      {(list.data?.unreadCount ?? 0) > 0 && (
        <Button title="Mark all as read" variant="secondary" size="sm" onPress={() => void markRead()} />
      )}
      {list.loading && !list.data ? <View style={{ height: 200 }}><Loading /></View>
        : items.length === 0 ? <Empty icon="notifications-outline" title="You're all caught up" hint="Updates about your appointments will appear here." />
        : items.map((n) => (
          <Pressable key={n.id} onPress={() => open(n.id, n.link, !!n.readAt)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            <Card style={{ borderColor: n.readAt ? t.border : t.primary }}>
              <View style={{ flexDirection: "row", gap: 10 }}>
                {!n.readAt && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: t.primary, marginTop: 7 }} />}
                <View style={{ flex: 1, gap: 2 }}>
                  <Text variant="subheading">{n.title}</Text>
                  {n.body ? <Text tone="muted">{n.body}</Text> : null}
                  <Text variant="caption" tone="faint">{timeAgo(n.createdAt)}</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))}
    </Screen>
  );
}
