"use client";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { CdssFrame } from "@/components/CdssFrame";

/**
 * Ask a clinician (beta; EK, 10 Dec 2026, for the funders): anyone describes the problem in a
 * chat. Fixed questions are asked, the triage rules say how urgent it is, and a CareBora
 * clinician reads every conversation and replies in the same thread. Test patients only.
 */
export default function AskAClinicianPage() {
  const { user, loading } = useAuth();
  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <div className="p-8"><Link href="/login?next=/ask-a-clinician">Sign in to ask a clinician</Link></div>;
  return <div className="mx-auto max-w-3xl px-4 py-10">
    <p className="text-sm font-semibold text-teal-700">BETA</p>
    <h1 className="mt-2 text-3xl font-semibold">Ask a clinician</h1>
    <div role="note" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <p className="font-semibold">Beta mode. Not for real medical problems yet.</p>
      <p className="mt-2 text-sm">Use made-up test patients only. Never enter a real person&apos;s name, number or details. If someone is seriously ill, go to the nearest health facility or call an ambulance now.</p>
    </div>
    <p className="mt-6 text-slate-700">Describe the problem in your own words. The assistant asks a few questions, tells you straight away if the answers show danger signs, and a CareBora clinician reads the conversation and replies here.</p>
    <CdssFrame screen="consult" title="Ask a clinician" />
    <p className="mt-4 text-xs text-slate-500">The chat checks for the clinician&apos;s reply every 30 seconds while it&apos;s open. You&apos;re signed in with your CareBora account; it ends after 5 minutes idle, and you reload this page to see your conversation again.</p>
  </div>;
}
