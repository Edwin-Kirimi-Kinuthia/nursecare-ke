import { NextResponse } from "next/server";
import { SignJWT, importPKCS8 } from "jose";
import { randomUUID } from "node:crypto";
import { db } from "@carebora/db";
import { getAuth } from "@/server/auth";

/**
 * GET /api/v1/cdss/launch
 *
 * Sends a signed-in care provider to the clinical decision support system (CDSS) with a
 * one-time pass, valid for 60 seconds, signed with CareBora's Ed25519 key. The CDSS holds only
 * the public key; it makes the provider's account there on first use, with the role its own
 * signed permission table gives a CareBora doctor, nurse or pharmacist.
 *
 * In development: the CDSS shows "test patients only" on every page.
 * Settings: CDSS_URL (the CDSS's https origin) and CDSS_SSO_PRIVATE_KEY (PKCS#8 PEM).
 */
const CDSS_ROLES = new Set(["doctor", "nurse", "pharmacy"]);
const PASS_SECONDS = 60;

function page(origin: string, message: string) {
  const url = new URL("/decision-support", origin);
  url.searchParams.set("problem", message);
  return NextResponse.redirect(url, 303);
}

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const auth = await getAuth(req);
  if (!auth) {
    return NextResponse.redirect(new URL("/login?next=/decision-support", origin), 303);
  }
  if (!CDSS_ROLES.has(auth.role)) {
    return page(origin, "Decision support is for doctors, nurses and pharmacists.");
  }
  const target = process.env.CDSS_URL?.trim();
  const pem = process.env.CDSS_SSO_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!target || !pem) {
    return page(origin, "Decision support isn't switched on yet.");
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
    return page(origin, "Your account can't use decision support.");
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
  const res = NextResponse.redirect(url, 303);
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}
