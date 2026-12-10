import { NextResponse } from "next/server";
import { SignJWT, importPKCS8 } from "jose";
import { randomUUID } from "node:crypto";
import { db } from "@carebora/db";
import { getAuth } from "@/server/auth";

/**
 * GET /api/v1/cdss/launch
 *
 * Sends any signed-in CareBora user to the clinical decision support system (CDSS) with a
 * one-time pass, valid for 60 seconds, signed with CareBora's Ed25519 key. The CDSS holds only
 * the public key; it makes the user's account there on first use, with the role its federation
 * settings give the user's CareBora role.
 *
 * Beta mode (funders, 10 Dec 2026): open to anyone with a CareBora account, not only care
 * providers, so they can test it. The CDSS shows "test patients only" on every page.
 * Settings: CDSS_URL (the CDSS's https origin) and CDSS_SSO_PRIVATE_KEY (PKCS#8 PEM).
 *
 * GET /api/v1/cdss/launch?embed=chat answers with JSON instead of a redirect: { url } for the
 * decision-support page to show the CDSS's assessment chat in a frame, or { problem }.
 * embed=consult is the patient consultation ("Ask a clinician", 10 Dec 2026); ?to=queue (no
 * embed) opens the clinicians' list of consultations in a new tab.
 */
const SCREENS = new Set(["chat", "consult", "queue"]);
const PASS_SECONDS = 60;

function page(origin: string, message: string, embedded: boolean) {
  if (embedded) {
    return NextResponse.json({ problem: message }, { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  const url = new URL("/decision-support", origin);
  url.searchParams.set("problem", message);
  return NextResponse.redirect(url, 303);
}

export async function GET(req: Request) {
  const here = new URL(req.url);
  const origin = here.origin;
  const embed = here.searchParams.get("embed") ?? "";
  const embedded = SCREENS.has(embed);
  const asked = here.searchParams.get("to") ?? "";
  const to = embedded ? embed : SCREENS.has(asked) ? asked : null;
  const auth = await getAuth(req);
  if (!auth) {
    if (embedded) return page(origin, "Sign in to use decision support.", true);
    return NextResponse.redirect(new URL("/login?next=/decision-support", origin), 303);
  }
  const target = process.env.CDSS_URL?.trim();
  const pem = process.env.CDSS_SSO_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!target || !pem) {
    return page(origin, "Decision support isn't switched on yet.", embedded);
  }
  const user = await db.user.findUnique({
    where: { id: auth.sub },
    select: {
      id: true,
      fullName: true,
      isActive: true,
      deletedAt: true,
      providerProfile: { select: { licenceNumber: true, verificationStatus: true } },
    },
  });
  if (!user || !user.isActive || user.deletedAt) {
    return page(origin, "Your account can't use decision support.", embedded);
  }
  const key = await importPKCS8(pem, "EdDSA");
  const now = Math.floor(Date.now() / 1000);
  const pass = await new SignJWT({
    name: user.fullName,
    role: auth.role,
    licence: user.providerProfile?.licenceNumber ?? undefined,
    verified: user.providerProfile?.verificationStatus === "verified",
  })
    .setProtectedHeader({ alg: "EdDSA", typ: "JWT" })
    .setIssuer("carebora")
    .setAudience("cdss")
    .setSubject(user.id)
    .setIssuedAt(now)
    .setExpirationTime(now + PASS_SECONDS)
    .setJti(randomUUID())
    .sign(key);
  const url = new URL("/ui/from-platform", target);
  url.searchParams.set("token", pass);
  if (to) url.searchParams.set("to", to);
  if (embedded) {
    return NextResponse.json(
      { url: url.toString() },
      { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } },
    );
  }
  const res = NextResponse.redirect(url, 303);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
