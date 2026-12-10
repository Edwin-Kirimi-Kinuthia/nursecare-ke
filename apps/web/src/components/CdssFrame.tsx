"use client";
import { useEffect, useState } from "react";

/**
 * A CDSS screen shown in a frame: the assessment chat (EK, 9 Dec 2026) or the patient
 * consultation (EK, 10 Dec 2026). The CDSS signs the provider in
 * with a one-time pass from /api/v1/cdss/launch?embed=chat; the full form opens in a new tab.
 */
export function CdssFrame({ screen, title }: { screen: "chat" | "consult"; title: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    fetch(`/api/v1/cdss/launch?embed=${screen}`, { credentials: "same-origin", cache: "no-store" })
      .then(async (res) => {
        const body = (await res.json().catch(() => ({}))) as { url?: string; problem?: string };
        if (!live) return;
        if (res.ok && body.url) setUrl(body.url);
        else setProblem(body.problem ?? "Decision support can't be reached just now.");
      })
      .catch(() => live && setProblem("Decision support can't be reached just now."));
    return () => { live = false; };
  }, [attempt, screen]);
  if (problem) {
    return <div role="alert" className="mt-6 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
      {problem} <button type="button" className="underline" onClick={() => { setProblem(null); setUrl(null); setAttempt((n) => n + 1); }}>Try again</button>
    </div>;
  }
  if (!url) return <p className="mt-6 text-slate-600">Opening…</p>;
  return <iframe
    src={url}
    title={title}
    className="mt-6 h-[75vh] min-h-[480px] w-full rounded-2xl border border-slate-200 bg-white"
    referrerPolicy="no-referrer"
  />;
}
