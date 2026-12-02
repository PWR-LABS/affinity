import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

import { renderReviewPage, reviewStyles } from "./review-page";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE = "affinity_mehi_review";
const SESSION_SECONDS = 12 * 60 * 60;
const TOKEN = /^[0-9a-f]{64}$/;
const PUBLIC_ORIGIN = "https://affinity.pwr-labs.ai";
const STYLE_HASH = createHash("sha256").update(reviewStyles).digest("base64");
const HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Content-Type": "text/html; charset=utf-8",
  "Content-Security-Policy": `default-src 'none'; style-src 'sha256-${STYLE_HASH}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function configuredKey() {
  const value = process.env.AFFINITY_MEHI_PASSWORD_SHA256;
  return value && TOKEN.test(value) ? Buffer.from(value, "hex") : null;
}

function sessionSignature(expiry: string, key: Buffer) {
  return createHmac("sha256", key).update(`mehi-review-v1:${expiry}`).digest();
}

function signedIn(request: NextRequest, key: Buffer) {
  const token = request.cookies.get(COOKIE)?.value ?? "";
  const match = /^(\d{10})\.([0-9a-f]{64})$/.exec(token);
  return Boolean(match && Number(match[1]) > Math.floor(Date.now() / 1000)
    && timingSafeEqual(sessionSignature(match[1], key), Buffer.from(match[2], "hex")));
}

function unavailable() {
  return new Response("Not found", { status: 404, headers: HEADERS });
}

export function GET(request: NextRequest) {
  const key = configuredKey();
  if (!key) return unavailable();
  return new Response(renderReviewPage(signedIn(request, key)), { headers: HEADERS });
}

export async function POST(request: NextRequest) {
  const key = configuredKey();
  if (!key) return unavailable();
  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? "";
  const sameLocalOrigin = /^(?:localhost|127\.0\.0\.1):\d{1,5}$/.test(host) && origin === `http://${host}`;
  if (origin !== PUBLIC_ORIGIN && !sameLocalOrigin) return new Response(null, { status: 403, headers: HEADERS });

  const contentType = request.headers.get("content-type")?.split(";", 1)[0];
  const length = request.headers.get("content-length") ?? "";
  if (contentType !== "application/x-www-form-urlencoded" || !/^\d{1,3}$/.test(length)) {
    return new Response(null, { status: 400, headers: HEADERS });
  }
  const password = new URLSearchParams(await request.text()).get("password") ?? "";
  const submitted = createHash("sha256").update(password).digest();
  if (!timingSafeEqual(submitted, key)) {
    return new Response(renderReviewPage(false, true), { status: 401, headers: HEADERS });
  }

  const expiry = String(Math.floor(Date.now() / 1000) + SESSION_SECONDS);
  const session = `${expiry}.${sessionSignature(expiry, key).toString("hex")}`;
  return new Response(null, {
    status: 303,
    headers: {
      ...HEADERS,
      Location: "/mehi",
      "Set-Cookie": `${COOKIE}=${session}; Path=/mehi; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Strict`,
    },
  });
}
