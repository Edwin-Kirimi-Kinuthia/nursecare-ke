"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { CdssFrame } from "@/components/CdssFrame";

export default function DecisionSupportPage() {
  return <Suspense fallback={<p className="p-8">Loading…</p>}><DecisionSupport /></Suspense>;
}

function DecisionSupport() {
  const { user, loading } = useAuth();
  const problem = useSearchParams().get("problem");
  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <div className="p-8"><Link href="/login?next=/decision-support">Sign in to use decision support</Link></div>;
  return <div className="mx-auto max-w-3xl px-4 py-10">
    <p className="text-sm font-semibold text-teal-700">BETA</p>
    <h1 className="mt-2 text-3xl font-semibold">Clinical decision support</h1>
    <div role="note" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <p className="font-semibold">Beta mode. Not for clinical use.</p>
      <p className="mt-2 text-sm">Use test patients only. Never enter a real patient&apos;s name, number or details. Its clinical content is still being reviewed and signed off by our clinicians, and it must not guide the care of a real patient.</p>
    </div>
    <p className="mt-6 text-slate-700">Describe the patient in your own words. The chat asks what it still needs and fills in the assessment form for you to check; then it gives the triage level with its reasons, the tests the guidelines call for, and the treatment plan with its source, dose checks and safety holds. Each step waits for your decision and your sign-off.</p>
    {problem && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{problem}</p>}
    <CdssFrame screen="chat" title="Assessment chat" />
    <div className="mt-4 flex flex-wrap gap-3">
      <a href="/api/v1/cdss/launch" target="_blank" rel="noopener" className="button-primary inline-flex">Open the full form (new tab)</a>
      <a href="/api/v1/cdss/launch?to=queue" target="_blank" rel="noopener" className="button-secondary inline-flex">Patients&apos; questions waiting (new tab)</a>
    </div>
    <p className="mt-4 text-xs text-slate-500">&ldquo;Review the form&rdquo; in the chat, and the full form, open in a new tab, so this chat stays open. You&apos;re signed in with your CareBora account; it ends after 5 minutes idle, and you reload this page to start again.</p>
  </div>;
}
