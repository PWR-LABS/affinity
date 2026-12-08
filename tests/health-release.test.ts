import assert from "node:assert/strict";
import test from "node:test";

import { GET } from "@/app/api/health/route";
import { getCoverageReadiness, resetCoverageReadinessCache } from "@/lib/coverage-readiness";
import { releaseIdentity } from "@/lib/deploy/release";
import { prisma } from "@/lib/prisma";

test("release identity accepts only a commit SHA and a safe branch", () => {
  const sha = "A".repeat(40);
  assert.deepEqual(releaseIdentity(sha, "main"), { commit: sha.toLowerCase(), branch: "main" });
  assert.deepEqual(releaseIdentity("not-a-sha", "main\nsecret"), { commit: null, branch: null });
  assert.deepEqual(releaseIdentity(undefined, undefined), { commit: null, branch: null });
});

test("health reports the runtime release identity without caching it", async () => {
  const previous = {
    commit: process.env.RENDER_GIT_COMMIT,
    branch: process.env.RENDER_GIT_BRANCH,
    database: process.env.DATABASE_URL,
  };
  const sha = "b".repeat(40);
  try {
    process.env.RENDER_GIT_COMMIT = sha;
    process.env.RENDER_GIT_BRANCH = "main";
    delete process.env.DATABASE_URL;
    const response = await GET(new Request("http://localhost/api/health"));
    const body = await response.json() as Record<string, unknown>;
    assert.equal(response.status, 200);
    assert.deepEqual(body.release, { commit: sha, branch: "main" });
    assert.equal(response.headers.get("cache-control"), "no-store");
  } finally {
    for (const [key, value] of Object.entries({
      RENDER_GIT_COMMIT: previous.commit,
      RENDER_GIT_BRANCH: previous.branch,
      DATABASE_URL: previous.database,
    })) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("a database outage leaves Render's probe healthy and the database diagnostic degraded", async (t) => {
  const database = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgresql://fixture@127.0.0.1:1/test";
  t.after(() => {
    if (database === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = database;
  });
  const query = t.mock.fn(async () => {
    throw new Error("Database offline");
  });
  const original = prisma.$queryRaw;
  Reflect.set(prisma, "$queryRaw", query);
  t.after(() => { Reflect.set(prisma, "$queryRaw", original); });
  const live = await GET(new Request("http://localhost/api/health"));
  assert.equal(live.status, 200);
  assert.equal((await live.json()).checks.database, undefined);
  assert.equal(query.mock.callCount(), 0);

  const diagnostic = await GET(new Request("http://localhost/api/health?db=1"));
  assert.equal(diagnostic.status, 503);
  assert.equal((await diagnostic.json()).checks.database, "error");
  assert.equal(query.mock.callCount(), 1);
});

test("coverage readiness distinguishes a failed query from missing data and rechecks after recovery", async (t) => {
  const database = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgresql://fixture@127.0.0.1:1/test";
  resetCoverageReadinessCache();
  t.after(() => {
    resetCoverageReadinessCache();
    if (database === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = database;
  });
  let offline = true;
  const employer = t.mock.fn(async () => {
    if (offline) throw new Error("Database offline");
    return [{ ok: 1 }];
  });
  for (const [target, method, replacement] of [
    [prisma, "$queryRaw", employer],
    [prisma.partDPlan, "findFirst", async () => null],
    [prisma.partDFormularyDrug, "findFirst", async () => null],
  ] as const) {
    const original = Reflect.get(target, method);
    Reflect.set(target, method, replacement);
    t.after(() => { Reflect.set(target, method, original); });
  }

  const now = Date.now();
  assert.deepEqual(await getCoverageReadiness(now), { employer: "unavailable", partD: "missing" });
  offline = false;
  assert.deepEqual(await getCoverageReadiness(now + 1_000), { employer: "unavailable", partD: "missing" });
  assert.equal(employer.mock.callCount(), 1);
  assert.deepEqual(await getCoverageReadiness(now + 5_001), { employer: "ready", partD: "missing" });
  assert.equal(employer.mock.callCount(), 2);
});
