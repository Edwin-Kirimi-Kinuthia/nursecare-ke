"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

/** Roles the decision support system has a matching role for, in its signed permission table. */
const CDSS_ROLES = ["doctor", "nurse", "pharmacy"];

export default function DecisionSupportPage() {
  return <Suspense fallback={<p className="p-8">Loading…</p>}><DecisionSupport /></Suspense>;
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
    <p className="mt-6 text-slate-700">Enter a patient&apos;s age, vital signs and findings. It gives the triage level with its reasons, the tests the guidelines call for, and the treatment plan with its source, dose checks and safety holds. Each step waits for your decision and your sign-off.</p>
    {problem && <p role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{problem}</p>}
    {allowed
      ? <a href="/api/v1/cdss/launch" target="_blank" rel="noopener" className="button-primary mt-6 inline-flex">Open decision support (new tab)</a>
      : <p className="mt-6 text-slate-600">Decision support is for doctors, nurses and pharmacists.</p>}
    <p className="mt-4 text-xs text-slate-500">It opens in a new tab, so a consultation in progress stays open. You&apos;re signed in with your CareBora account; it ends after 5 minutes idle, and you open it again from here.</p>
  </div>;
}
