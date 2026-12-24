"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { isAccessError } from "@carebora/shared";
import { useAuth } from "@/components/AuthProvider";
import { SectionShell, useSection } from "@/components/dashboard/section";
import { api, when } from "@/lib/api";

export default function OrderMessagesPage() {
  const { vendorOrderId } = useParams<{ vendorOrderId: string }>();
  const { user, loading } = useAuth();
  if (loading) return <p className="p-6">Loading…</p>;
  if (!user) return <Link className="button-primary m-6" href={`/login?next=/orders/messages/${vendorOrderId}`}>Sign in to read your messages</Link>;
  return <Conversation key={`${user.id}:${vendorOrderId}`} id={vendorOrderId} admin={user.role === "admin"} />;
}

function Conversation({ id, admin }: { id: string; admin: boolean }) {
  const [cursors, setCursors] = useState<string[]>([]);
  const before = cursors.at(-1);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const fetcher = useCallback(() => api.getOrderMessages(id, before), [id, before]);
  const { data, loading, error, reload } = useSection(fetcher, true);
  const history = useRef<HTMLDivElement>(null);
  const latest = data?.messages.at(-1)?.id;
  const oldest = data?.messages[0]?.id;

  useEffect(() => {
    const timer = setInterval(() => { if (document.visibilityState === "visible") void reload(); }, 10000);
    return () => clearInterval(timer);
  }, [reload]);
  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [latest]);

  async function send() {
    if (sending || !body.trim()) return;
    setSending(true);
    setSendError("");
    try {
      await api.sendOrderMessage(id, { body: body.trim() });
      setBody("");
      await reload();
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Could not send message. Please try again.");
      if (isAccessError(err)) await reload();
    } finally { setSending(false); }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 [overflow-wrap:anywhere]">
      <h1 className="mb-4 text-2xl font-bold">Order messages</h1>
      <SectionShell loading={loading} error={data ? null : error} onRetry={reload}>
        {data && <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          {error && <p role="alert" className="text-sm text-rose-700">Could not refresh messages. {error}</p>}
          <header>
            <Link href={admin || data.asClient ? `/orders/${data.orderId}` : `/vendor/orders/${id}`} className="text-sm font-semibold text-teal-800 underline">
              Order #{data.orderId.slice(0, 8).toUpperCase()}
            </Link>
            <h2 className="mt-2 text-xl font-semibold">{data.asClient ? data.pharmacyName : data.clientName}</h2>
            <p className="text-sm text-slate-600">Shared with {data.asClient ? "this pharmacy" : `the client, ${data.pharmacyName}`} and Care Bora admins.</p>
          </header>
          <div className="flex gap-4 text-sm font-medium text-teal-800">
            {data.hasOlder && oldest && <button disabled={sending} onClick={() => setCursors([...cursors, oldest])}>Older messages</button>}
            {before && <button onClick={() => setCursors(cursors.slice(0, -1))}>Newer messages</button>}
          </div>
          <div ref={history} role="log" aria-label="Order conversation" className="max-h-[45vh] space-y-3 overflow-y-auto">
            {!data.messages.length && <p className="rounded-lg bg-slate-50 p-4 text-center text-sm text-slate-600">No messages yet.</p>}
            {data.messages.map(m => (
              <div key={m.id} className={`w-fit max-w-[88%] rounded-xl px-4 py-3 ${m.mine ? "ml-auto bg-teal-50" : "bg-slate-100"}`}>
                <p className="text-xs text-slate-600"><strong>{m.mine ? "You" : m.author}</strong> · {when(m.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-900">{m.body}</p>
              </div>
            ))}
          </div>
          {!data.canSend ? <p>This client account is no longer active.</p> : before ?
            <button className="button-secondary" onClick={() => setCursors([])}>Return to latest messages</button> :
            <form onSubmit={e => { e.preventDefault(); void send(); }} className="space-y-3">
              <label className="block text-sm font-medium">Message
                <textarea value={body} onChange={e => setBody(e.target.value)} disabled={sending} maxLength={2000} rows={3}
                  placeholder="Write a message about this order" className="mt-1 block w-full rounded-xl border border-slate-300 p-3 text-base font-normal" />
              </label>
              {sendError && <p role="alert" className="text-sm text-rose-700">{sendError}</p>}
              <button className="button-primary" disabled={sending || !body.trim()}><Send className="size-4" />{sending ? "Sending…" : "Send message"}</button>
            </form>}
        </section>}
      </SectionShell>
    </main>
  );
}
