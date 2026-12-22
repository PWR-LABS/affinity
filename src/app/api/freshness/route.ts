import { NextResponse } from "next/server";
import { MARKETPLACE_CATALOG, marketplaceCatalogFreshness, SUPPORTED_MARKETPLACE_PLAN_YEARS } from "@/lib/marketplace/states";
import { MEDICAID_GUIDANCE_REVIEWED, medicaidGuidanceCurrent } from "@/lib/medicaid/federal";
import { OHIO_MEDICAID_GUIDANCE_REVIEWED, ohioMedicaidGuidanceCurrent } from "@/lib/medicaid/states";

export const dynamic = "force-dynamic";

/** Source freshness is distinct from liveness, reachability and policy-content review. */
export async function GET() {
  const marketplace = marketplaceCatalogFreshness();
  return NextResponse.json({
    overall: marketplace.status === "current" && medicaidGuidanceCurrent() && ohioMedicaidGuidanceCurrent() ? "covered_scopes_checked" : "attention_required",
    marketplace: { ...marketplace, defaultYear: MARKETPLACE_CATALOG.defaultYear, supportedYears: SUPPORTED_MARKETPLACE_PLAN_YEARS, scope: "Official year/platform metadata and bounded synthetic availability probes; live quotes are requested separately." },
    guidance: { lastReviewed: MEDICAID_GUIDANCE_REVIEWED, status: medicaidGuidanceCurrent() ? "within_review_window" : "review_required", scope: "Federal and New York policy meaning and state application completion are not certified by the catalog refresh." },
    ohioGuidance: { lastReviewed: OHIO_MEDICAID_GUIDANCE_REVIEWED, status: ohioMedicaidGuidanceCurrent() ? "within_review_window" : "review_required", scope: "Ohio Group VIII policy review only." },
    indexedCoverage: { status: "not_certified_by_catalog_refresh" },
  }, { status: marketplace.status === "current" ? 200 : 503, headers: { "cache-control": "no-store" } });
}
