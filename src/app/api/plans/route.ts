import { NextResponse } from "next/server";

import { AmbiguousZipError, runLivePlans, ZipNotFoundError } from "@/lib/decision/live";
import { MarketplaceApiError } from "@/lib/marketplace/client";
import { MARKETPLACE_PLAN_YEAR_ERROR, marketplaceCatalogFreshness, parseMarketplacePlanYear, StateNotSupportedError } from "@/lib/marketplace/states";

export const dynamic = "force-dynamic";

/** Live plan board. Key stays server-side; request body (income, doctors, meds) is never logged. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const b = (body ?? {}) as Record<string, unknown>;
  const zip = String(b.zip ?? "").trim();
  const income = Number(b.income);
  const age = Number(b.age);
  const householdSize = Number(b.householdSize ?? 1);
  const year = parseMarketplacePlanYear(b.year);
  const missing = (value: unknown) => value == null || (typeof value === "string" && value.trim() === "");

  if (!/^\d{5}$/.test(zip)) return NextResponse.json({ error: "Enter a valid 5-digit ZIP code." }, { status: 400 });
  if (year === undefined) return NextResponse.json({ error: MARKETPLACE_PLAN_YEAR_ERROR }, { status: 400 });
  if (missing(b.income) || !Number.isFinite(income) || income < 0) return NextResponse.json({ error: "Enter your annual income." }, { status: 400 });
  if (missing(b.age) || !Number.isInteger(age) || age < 0 || age > 120) return NextResponse.json({ error: "Enter a valid age." }, { status: 400 });
  if (!Number.isInteger(householdSize) || householdSize < 1 || householdSize > 12)
    return NextResponse.json({ error: "Household size must be 1–12." }, { status: 400 });
  if (b.employerOffer !== undefined && b.employerOffer !== 'none') return NextResponse.json({code:'offer_review',error:'Confirm the employer offer’s affordability and minimum value with the official Marketplace before relying on subsidized prices.'},{status:400});
  if (householdSize > 1)
    return NextResponse.json({ error: "This plan estimate currently supports one person at a time. For a larger household, use the official Marketplace so each member's age is included." }, { status: 400 });
  if (marketplaceCatalogFreshness().status !== "current") return NextResponse.json({ code: "sources_stale", error: "Our plan sources are overdue for a check. Use the official Marketplace for current plans." }, { status: 503 });

  const doctors = Array.isArray(b.doctors)
    ? (b.doctors as Array<Record<string, unknown>>)
        .map((d) => ({ npi: String(d.npi ?? "").trim(), label: d.label ? String(d.label) : undefined }))
        .filter((d) => /^\d{10}$/.test(d.npi))
        .slice(0, 12)
    : [];
  const drugs = Array.isArray(b.drugs)
    ? (b.drugs as Array<Record<string, unknown>>)
        .map((d) => ({ rxcui: String(d.rxcui ?? "").trim(), label: d.label ? String(d.label) : undefined }))
        .filter((d) => d.rxcui.length > 0)
        .slice(0, 20)
    : [];

  try {
    const result = await runLivePlans({ zip, income, householdSize, age, year, doctors, drugs });
    return NextResponse.json({ ...result, year });
  } catch (err) {
    if (err instanceof ZipNotFoundError) {
      return NextResponse.json({ error: "We couldn't find a county for that ZIP. Double-check your ZIP code." }, { status: 400 });
    }
    if (err instanceof AmbiguousZipError) {
      return NextResponse.json({ code: "county_ambiguous", error: "This ZIP spans multiple counties. Use the official Marketplace to confirm your county before comparing plans." }, { status: 409 });
    }
    if (err instanceof StateNotSupportedError) {
      const m = err.marketplace;
      return NextResponse.json(
        {
          code: "state_marketplace",
          error: `${m.state} runs its own marketplace. Use its official site for plans and subsidies.`,
          marketplace: { name: m.name, url: `https://${m.url}` },
        },
        { status: 400 },
      );
    }
    // Do not log request-specific upstream paths: a failed ZIP lookup puts the ZIP in the error message.
    console.error("plan board failed:", err instanceof MarketplaceApiError ? `marketplace_${err.status}` : "unexpected");
    return NextResponse.json({ error: "We couldn't reach the Marketplace right now. Try again in a moment." }, { status: 502 });
  }
}
