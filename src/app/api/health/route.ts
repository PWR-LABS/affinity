import { NextResponse } from "next/server";

import { releaseIdentity } from "@/lib/deploy/release";
import { MarketplaceClient } from "@/lib/marketplace/client";
import { prisma } from "@/lib/prisma";
import { marketplaceCatalogFreshness } from "@/lib/marketplace/states";

export const dynamic = "force-dynamic";

/**
 * Render probes the default path to check that the web process is responsive.
 * `?db=1` checks the indexed database tables. `?deep=1` also makes one live
 * Marketplace county lookup. A dependency error returns 503 on those probes.
 */
export async function GET(req: Request) {
  const search = new URL(req.url).searchParams;
  const deep = search.get("deep") === "1";
  const checks: Record<string, string> = { app: "ok" };

  if (deep || search.get("db") === "1") {
    if (process.env.DATABASE_URL) {
      try {
        await prisma.$queryRaw`SELECT 1 FROM "TicNpiIndex" LIMIT 1`;
        await prisma.$queryRaw`SELECT 1 FROM "TicFilePlanSet" f JOIN "TicPlanSet" s ON s.id=f."setId" JOIN "TicPlanSetEntry" e ON e."setId"=s.id LIMIT 1`;
        checks.database = "ok";
      } catch {
        checks.database = "error";
      }
    } else {
      checks.database = "skipped";
    }
  }

  // Cheap presence check (always): is the key wired at all?
  checks.marketplaceApiKey = process.env.MARKETPLACE_API_KEY ? "present" : "absent";

  // Deep check: prove the key authenticates with one real, cache-bypassed call. Never leaks the key.
  if (deep) {
    const client = new MarketplaceClient({ useCache: false });
    if (!client.isLive) {
      checks.marketplaceApi = "absent";
    } else {
      try {
        await client.countiesByZip("78701"); // any valid ZIP; a 2xx proves the key authenticates
        checks.marketplaceApi = "ok";
      } catch (err) {
        // Expired/invalid key (401/403) or a Marketplace outage — either way, degraded. Status only, no key.
        const status = (err as { status?: number }).status;
        checks.marketplaceApi = status ? `error:${status}` : "error";
      }
    }
  }

  const ok = Object.values(checks).every((v) => v === "ok" || v === "skipped" || v === "present" || v === "absent");
  return NextResponse.json(
    {
      status: ok ? "ok" : "degraded",
      service: "affinity",
      release: releaseIdentity(process.env.RENDER_GIT_COMMIT, process.env.RENDER_GIT_BRANCH),
      checks,
      ticServingFormats: ["npi-prefix-v1"],
      ticPlanServingFormats: ["shared-plan-set-v1"],
      sourceFreshness: marketplaceCatalogFreshness(),
      nodeEnv: process.env.NODE_ENV ?? "unknown",
    },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
