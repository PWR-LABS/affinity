import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { GET, POST } from "../src/app/mehi/route";

const url = "https://affinity.pwr-labs.ai/mehi";
const fixturePassword = "test-only-credential-used-in-this-test";
const secretName = "AFFINITY_MEHI_PASSWORD_SHA256";

function submit(password: string, origin = "https://affinity.pwr-labs.ai") {
  const body = new URLSearchParams({ password }).toString();
  return new NextRequest(url, {
    method: "POST", body,
    headers: { origin, "content-type": "application/x-www-form-urlencoded", "content-length": String(Buffer.byteLength(body)) },
  });
}

test("the MeHI route fails closed and protects all reviewer material", async () => {
  const previous = process.env[secretName];
  try {
    delete process.env[secretName];
    assert.equal(GET(new NextRequest(url)).status, 404);
    assert.equal((await POST(submit(fixturePassword))).status, 404);
    process.env[secretName] = createHash("sha256").update(fixturePassword).digest("hex");

    const locked = GET(new NextRequest(`${url}?password=${fixturePassword}`));
    assert.equal(locked.status, 200);
    assert.equal(locked.headers.get("referrer-policy"), "same-origin");
    assert.match(locked.headers.get("cache-control") ?? "", /no-store/);
    assert.match(locked.headers.get("x-robots-tag") ?? "", /noindex/);
    const login = await locked.text();
    assert.match(login, /Reviewer password/);
    assert.doesNotMatch(login, /Sample renewal notice/);
    assert.doesNotMatch(login, new RegExp(fixturePassword));

    const wrong = await POST(submit("wrong"));
    assert.equal(wrong.status, 401);
    assert.equal(wrong.headers.has("set-cookie"), false);
    assert.doesNotMatch(await wrong.text(), /Sample renewal notice/);
    assert.equal((await POST(submit(fixturePassword, "https://example.com"))).status, 403);

    const unlock = await POST(submit(fixturePassword));
    const cookie = unlock.headers.get("set-cookie") ?? "";
    assert.equal(unlock.status, 303);
    assert.equal(unlock.headers.get("location"), "/mehi");
    assert.match(cookie, /Path=\/mehi.*HttpOnly; Secure; SameSite=Strict/);
    const session = cookie.split(";")[0];
    const unlocked = await GET(new NextRequest(url, { headers: { cookie: session } })).text();
    assert.match(unlocked, /Sample renewal notice/);
    assert.match(unlocked, /Explore the live product/);
    const forged = session.slice(0, -1) + (session.endsWith("0") ? "1" : "0");
    assert.doesNotMatch(await GET(new NextRequest(url, { headers: { cookie: forged } })).text(), /Sample renewal notice/);
    process.env[secretName] = createHash("sha256").update("rotated-test-password").digest("hex");
    assert.doesNotMatch(await GET(new NextRequest(url, { headers: { cookie: session } })).text(), /Sample renewal notice/);
  } finally {
    if (previous === undefined) delete process.env[secretName];
    else process.env[secretName] = previous;
  }
});
