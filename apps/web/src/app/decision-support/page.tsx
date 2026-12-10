"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

/** Roles the decision support system has a matching role for, in its signed permission table. */
const CDSS_ROLES = ["doctor", "nurse", "pharmacy"];

export default function DecisionSupportPage() {
  return <Suspense fallback={<p className="p-8">Loading…</p>}><DecisionSupport /></Suspense>;
}

/**
 * The assessment chat, shown here in a frame (EK, 9 Dec 2026). The CDSS signs the provider in
 * with a one-time pass from /api/v1/cdss/launch?embed=chat; the full form opens in a new tab.
 */
function Chat() {
  const [url, setUrl] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetch("/api/v1/cdss/launch?embed=chat", { credentials: "same-origin", cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { url?: string; problem?: string };
        if (!live) return;
        if (res.ok && body.url) setUrl(body.url);
        else setProblem(body.problem ?? "Decision support can't be reached just now.");
      })
      .catch(() => live && setProblem("Decision support can't be reached just now."));
    return () => { live = false; };
  }, [attempt]);
  if (problem) {
    return <div role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
      {problem} <button type="button" className="underline" onClick={() => { setProblem(null); setUrl(null); setAttempt((n) => n + 1); }}>Try again</button>
    </div>;
  }
  if (!url) return <p className="mt-6 text-slate-600">Opening the assessment chat…</p>;
  return <iframe
    src={url}
    title="Assessment chat"
    className="mt-6 h-[75vh] min-h-[480px] w-full rounded-2xl border border-slate-200 bg-white"
    referrerPolicy="no-referrer"
  />;
}

function DecisionSupport() {
  const { user, loading } = useAuth();
  const problem = useSearchParams().get("problem");
  if (loading) return <p className="p-8">Loading…</p>;
  if (!user) return <div className="p-8"><Link href="/login?next=/decision-support">Sign in to use decision support</Link></div>;
  const allowed = CDSS_ROLES.includes(user.role);
  return <div className="mx-auto max-w-3xl px-4 py-10">
    <p className="text-sm font-semibold text-teal-700">FOR CARE PROVIDERS</p>
    <h1 className="mt-2 text-3xl font-semibold">Clinical decision support</h1>
    <div role="note" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <p className="font-semibold">In development. Not for clinical use.</p>
      <p className="mt-2 text-sm">Use test patients only. Never enter a real patient&apos;s name, number or details. Its clinical content is still being reviewed and signed off by our clinicians, and it must not guide the care of a real patient.</p>
    </div>
    <p className="mt-6 text-slate-700">Describe the patient in your own words. The chat asks what it still needs and fills in the assessment form for you to check; then it gives the triage level with its reasons, the tests the guidelines call for, and the treatment plan with its source, dose checks and safety holds. Each step waits for your decision and your sign-off.</p>
    {problem && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{problem}</p>}
    {allowed
      ? <>
          <Chat />
          <a href="/api/v1/cdss/launch" target="_blank" rel="noopener" className="button-primary mt-4 inline-flex">Open the full form (new tab)</a>
        </>
      : <p className="mt-6 text-slate-600">Decision support is for doctors, nurses and pharmacists.</p>}
    <p className="mt-4 text-xs text-slate-500">&ldquo;Review the form&rdquo; in the chat, and the full form, open in a new tab, so this chat stays open. You&apos;re signed in with your CareBora account; it ends after 5 minutes idle, and you reload this page to start again.</p>
  </div>;
}
