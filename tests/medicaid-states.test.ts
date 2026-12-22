import assert from "node:assert/strict";
import { test } from "node:test";

import {
  FEATURED_MEDICAID_CHANGES,
  STATE_MEDICAID_RESOURCES,
  featuredMedicaidChange,
  medicaidChangeUrl,
  medicaidResourceByCode,
  OHIO_MEDICAID_GUIDANCE_REVIEWED_DAY,
  ohioMedicaidGuidanceCurrent,
} from "@/lib/medicaid/states";
import { FEDERAL_MEDICAID_CHANGES, MEDICAID_GUIDANCE_REVIEWED, MEDICAID_GUIDANCE_REVIEWED_DAY, medicaidGuidanceCurrent } from "@/lib/medicaid/federal";

test("covers all 50 states plus the District of Columbia exactly once", () => {
  assert.equal(STATE_MEDICAID_RESOURCES.length, 51);
  const codes = new Set(STATE_MEDICAID_RESOURCES.map((resource) => resource.code));
  assert.equal(codes.size, 51);
  assert.ok(codes.has("DC"));
  assert.ok(codes.has("NY"));
  assert.ok(codes.has("OH"));
});

test("every state has an official secure entry point and phone number", () => {
  for (const resource of STATE_MEDICAID_RESOURCES) {
    assert.match(resource.code, /^[A-Z]{2}$/);
    assert.match(resource.applyUrl, /^https:\/\//, `${resource.code} needs an HTTPS state link`);
    assert.match(resource.phone, /\d{3}/, `${resource.code} needs a phone number`);
  }
});

test("state lookup and CMS change guides are case-insensitive", () => {
  assert.equal(medicaidResourceByCode("ny")?.program, "New York State Medicaid");
  assert.equal(medicaidResourceByCode("oh")?.phone, "844-640-6446");
  assert.equal(medicaidResourceByCode("CA")?.applyUrl, "https://www.dhcs.ca.gov/medi-cal/apply/");
  assert.equal(medicaidResourceByCode("AL")?.phone, "800-362-1504");
  assert.equal(medicaidResourceByCode("DC")?.phone, "202-727-5355");
  assert.equal(medicaidResourceByCode("XX"), undefined);
  assert.equal(medicaidChangeUrl("ca"), "https://www.medicaid.gov/renew-info/CA");
});

test("New York and Ohio have dated, source-backed state watches", () => {
  assert.deepEqual(FEATURED_MEDICAID_CHANGES.map((change) => change.code), ["NY", "OH"]);
  assert.ok(featuredMedicaidChange("NY")?.sources.some((source) => source.url.startsWith("https://www.nyc.gov/")));
  assert.ok(featuredMedicaidChange("oh")?.sources.some((source) => source.url.startsWith("https://codes.ohio.gov/")));
  assert.equal(featuredMedicaidChange("CA"), undefined);
});

test("federal renewals, work checks and the state transition keep separate scope, timing and sources", () => {
  assert.equal(new Date(`${MEDICAID_GUIDANCE_REVIEWED_DAY}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric", year: "numeric" }), MEDICAID_GUIDANCE_REVIEWED);
  assert.deepEqual(FEDERAL_MEDICAID_CHANGES.map((change) => change.id), ["renewals", "community-engagement", "community-engagement-hold-harmless"]);
  assert.match(FEDERAL_MEDICAID_CHANGES[0].summary, /adult expansion group/);
  assert.match(FEDERAL_MEDICAID_CHANGES[1].summary, /Some adults/);
  assert.match(FEDERAL_MEDICAID_CHANGES[2].summary, /With CMS approval.*based only on the new work requirement/);
  for (const change of FEDERAL_MEDICAID_CHANGES) {
    assert.match(change.sourceUrl, /^https:\/\//);
    assert.match(change.kicker, /2027/);
  }
});


test("the Ohio transition has an independent dated review and official state and CMS sources", () => {
  const ohio = featuredMedicaidChange("OH")!;
  const facts = ohio.facts.join(" ");
  assert.match(facts, /otherwise eligible applicants and current members.*solely/);
  assert.match(facts, /subject to CMS approval.*has yet to be verified/);
  assert.match(facts, /income and residency.*denial or loss/);
  assert.match(ohio.action, /deadline on the notice/);
  assert.ok(ohio.sources.some(source => source.url.startsWith("https://medicaid.ohio.gov/resources-for-providers/")));
  assert.ok(ohio.sources.some(source => source.url.startsWith("https://www.cms.gov/newsroom/press-releases/")));
  const start = Date.parse(`${OHIO_MEDICAID_GUIDANCE_REVIEWED_DAY}T00:00:00Z`);
  assert.equal(ohioMedicaidGuidanceCurrent(start - 1), false);
  assert.equal(ohioMedicaidGuidanceCurrent(Date.parse("2027-01-01")), true);
  assert.equal(medicaidGuidanceCurrent(Date.parse("2027-01-01")), false);
  assert.equal(ohioMedicaidGuidanceCurrent(start + 30 * 86_400_000), false);
});
