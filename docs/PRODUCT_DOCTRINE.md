# [affinity.] PRODUCT_DOCTRINE

---

## Current product and evidence boundaries

The public app starts with [guru](https://affinity.pwr-labs.ai/), a guided workspace that helps users find coverage routes, check published evidence, compare declared premiums, and prepare confirmation steps. Discover, Coverage, Compare, and How also have direct entry points. Guided conversation and structured checks work independently of the optional model, subject to each check’s source requirements.

- **Optional connected conversation.** The user must select connected guru. When a turn uses it, [affinity.] sends recent text, confirmed workspace inputs, and relevant tool evidence through its server to OpenAI. The model may explain evidence and propose edits or checks for confirmation. The application computes results from structured tools and clears affected results when their inputs change. Model responses remain fallible. The availability of connected turns depends on service, pricing, and fair-use checks. [Privacy and data flow](https://affinity.pwr-labs.ai/privacy)
- **Marketplace comparisons.** When source checks are current, the ACA board uses the Marketplace feed. It prioritizes plans listing all selected doctors, then more selected medications, then lower estimated net premium. It shows monthly and annualized net premium, deductible, and in-network out-of-pocket maximum. A missing premium stays unknown, and annualized premium excludes care spending. Independent issuer corroboration, full annual care-cost ranking, and A–F verification grades exist in tested code outside the public ACA board.
- **Year and source freshness.** The Marketplace catalog supports 2026 and 2027 and supplies the checked default and state exchange routing for the selected year, including Oregon’s platform change. Expiry pauses affected estimates and provider suggestions and directs users to official services. The [catalog updater](FRESHNESS_UPDATER.md) validates official year and platform metadata with bounded availability checks. Medicaid guidance and separately indexed employer and Part D data each have their own requirements. The live [Sources and freshness page](https://affinity.pwr-labs.ai/sources) describes the current status.
- **Medicaid navigation across all 50 states and D.C.** Discover asks for the state explicitly and directs users to the appropriate official service. The [Medicaid desk](https://affinity.pwr-labs.ai/medicaid) links to application routes and, where available, renewal help and member contacts. It shows reviewed federal and selected state policy summaries within a 30-day review window. The source watcher flags changes without rewriting guidance or renewing the policy review date. A state agency makes the eligibility determination, and the individual notice controls renewal and verification steps.
- **Employer and commercial coverage.** The doctors-only checker uses validated provider memberships joined to plan links for selected issuer files. A dated listing within 60 days supports a positive issuer-file listing for the checked identity. Missing, partial, undated, future-dated, or stale evidence remains unknown. An employer identifier can span benefit options, and an issuer-file listing cannot establish which option an individual has, whether a future plan year will match, or whether a provider accepts it. No loaded file establishes whole-plan completeness or national employer coverage.
- **Ohio insurer navigation.** The public [Coverage page](https://affinity.pwr-labs.ai/verify/my-coverage) directs users to official Ohio Medicaid and Medicare insurer resources. The member portal is where users confirm actual enrollment, plan identity, and coverage dates.
- **Medicare Part D.** When the CMS formulary index is ready, the statewide medication-first shortlist compares standalone Part D plans by listed medications, restrictions, and tier. The exact-plan checker can include a user-selected Medicare Advantage plan. Both report published prior authorization, step therapy, and quantity limits. The shortlist does not rank premiums or pharmacy-specific prices or compare Medicare Advantage service areas. Confirm formulary details and individual coverage with Medicare or the plan.
- **Engine and coverage development.** `reconcileMany()` is the N-way evidence engine. Independent agreement compounds toward a hard 0.95 cap, a conflict stays consensus-unknown, and the two-source form is a view over the same core. The curated commercial issuer registry, streaming validator, and measured parse throughput inform a possible larger build. Their existence does not establish additional live source coverage.
- **Access and privacy.** No user account or saved household profile is needed. The app does not save household answers or guru transcripts to its database or application logs. Optional connected turns and structured searches send relevant data to their named services. The fair-use ledger records limited usage and pseudonymous browser/network identifiers. Follow the [public data-flow notice](https://affinity.pwr-labs.ai/privacy) for provider handling and browser-memory behavior.

### Dated release and verification evidence

| Date | Finding |
| --- | --- |
| November 3, 2026 | The 2026/2027 year selectors, year-specific routing, and catalog guard shipped. 2027 was the checked default at activation. The responding release and bounded source-pair checks are historical evidence. [Activation record](evaluation/2026-11-03-updater-activation.md) |
| November 4, 2026 | The employer evidence safeguards shipped. A later validated November SuperMed file supported specific listings at that time. These checks do not establish present-day or national coverage. [Employer evidence verification](evaluation/2026-11-04-employer-evidence-safety.md) |
| November 15, 2026 | Public guided and user-selected connected text guru shipped. A small hosted exercise verified the connected path and fair-use handling on the release. This is release evidence, with no assurance that a model is available for a given visit. [Public release record](evaluation/2026-11-15-guru-release.md) |
| December 8, 2026 | The shared-network ceiling rose to 20 attempts per rolling minute so two ordinary browsers can each use their individual 10-attempt minute allowance. Existing daily, monthly, and site limits continued to apply. [Shared-network change](https://github.com/PWR-LABS/affinity/pull/66) |
| December 14, 2026 | The Medicaid desk and both guru modes adopted the same reviewed Ohio work-rule transition guidance. The release separates notice deadlines, first-time application steps, the conditional CMS transition option, and Marketplace enrollment dates. It does not establish approval of Ohio’s mitigation plan or decide an individual case. [Ohio guidance change](https://github.com/PWR-LABS/affinity/pull/68) |
| December 28, 2026 | The public app responded on the December 14 release. Its freshness endpoint showed the Marketplace catalog observation from December 14 had expired on December 22, while the November 29 Medicaid review was still within its review window at the time of the check. [Public freshness endpoint](https://affinity.pwr-labs.ai/api/freshness) |

The June 2026 Part D ingest counted 1,124,586 formulary rows across 5,518 plans in all 50 states. Runtime readiness is checked separately. [July 5 ingest record](../CHANGELOG.md#medicare-part-d--the-formulary--restriction-detail-layer-2026-07-05) · [August formulary audit](PARTD_DISCLOSURE_AUDIT.md)

The Outside-In evaluation includes a 31-case fixture preflight, a 30-case mixed-basis eligibility replay, and a two-profile, 20-row same-feed plan-board comparison. These are bounded technical checks. Human comprehension, assistive-technology review, written Marketplace API terms and attribution, and institutional approval remain outside those results. [Evaluation protocol and evidence](PILOT_EVALUATION.md) · [Compliance notes](COMPLIANCE_NOTES.md)

The [production-readiness bundle](../scripts/eval-production-readiness.ts) defines the application’s verification gates, with frozen fixtures for historical cases and a separate real-clock catalog check. A passing test run establishes the outcome of those checks at its recorded revision.

---

## 0. What this document is

Operating manual for **[affinity.]**, a **[PWR] LABS** product lane.

| Role | Holds |
| --- | --- |
| **Doctrine** | Product thesis, principles, scope honesty |
| **Codebook** | Env keys, repo layout, verification |
| **Changelog** | Build log in `CHANGELOG.md` |

Vision spec: [`docs/AFFINITY_PRODUCT_VISION.md`](AFFINITY_PRODUCT_VISION.md). **Portfolio admin:** **[nucleus.]**, with no runtime dependency.

---

## 1. Product thesis

**[affinity.]** helps people navigate coverage options, compare plans, and confirm directory claims before they act.

- **Primary objects:** `Profile` (household: ZIP, income, doctors by NPI, meds + dosage) and `Plan` (QHP).
- **Core job:** compare source-reported doctor and medication coverage and plan costs with explicit
  uncertainty. The target architecture adds independent corroboration, a full expected annual-cost
  estimate, and per-claim confidence; the live ACA board does not yet provide those three features.
- **Public role:** free, neutral decision support. Official agencies and insurers determine eligibility, confirm coverage, and handle enrollment.

**Who it serves:** people navigating HealthCare.gov or a state exchange who need to keep specific doctors or medications, including people moving off Medicaid. Separate source-backed tools also serve people checking Part D formularies or employer-plan provider listings.

---

## 2. Non-negotiables

- **Network truth.** Never present "in-network" or "on-formulary" as fact. Every coverage claim carries
  **source, freshness, and confidence**; conflicts are surfaced; the user is always told to confirm with
  the provider's office and the official Marketplace before enrolling.
- **Freshness is enforced, not assumed.** Year/routing data require dated source checks and expiry. Routine structured updates may publish only after validation; unknown or overdue sources must stop unsupported estimates and point to official services. A retrieval timestamp does not renew a policy-content review. The [freshness updater](FRESHNESS_UPDATER.md) enforces this defined catalog contract; policy meaning and separately indexed coverage require their own evidence.
- **Total cost of care is the target, not a present-tense runtime claim.** The live board shows net
  monthly and annualized premium alongside deductible and out-of-pocket maximum, and says clearly that
  annual premium excludes care spending. The tested cost engine is not yet the live ranking key.
- **Neutral.** No commission steering, no broker funnel, no plan kickbacks. The tool serves the user.
- **Decision support, not advice.** Not licensed insurance or financial advice; defer the final word to
  the provider and the official Marketplace.
- **Privacy and data minimization.** Keep personal inputs out of URLs, use POST for sensitive checks, and explain which services process the request. Hold workspace answers in browser memory and disclose optional connected text processing before use.
- **Structure before the model.** Deterministic checks provide the evidence. Guided mode is the default. Users can opt into connected text explanations and confirm changes before applying them.
- **Provenance.** Every network and formulary datum records its source and fetch time.
- **A majority never silently wins.** When independent sources conflict, the answer stays consensus-unknown
  and the confidence collapses. Adding sources must not become a way to outvote a disagreement.

---

## 3. Documentation loop

1. `docs/PRODUCT_DOCTRINE.md`, this file (doctrine + non-negotiables)
2. `docs/AFFINITY_PRODUCT_VISION.md`, full vision + roadmap
3. `CHANGELOG.md`, build log / changelog
4. `README.md`, repo map, quickstart, deploy
5. `docs/PILOT_EVALUATION.md`, synthetic-first Outside-In protocol and remaining gates

---

## 4. Where this is going

affinity starts at the hardest moment, losing Medicaid and choosing an ACA plan, but it is built to become
the **coverage-truth layer for any plan**. The engine is source-agnostic: every answer carries its source,
freshness, and confidence, so a new coverage type is a new data source rather than a new product.

The repository has source adapters for ACA Marketplace, Medicare Part D, and commercial plans via
Transparency in Coverage. Their live availability and evidence depth differ: the ACA board uses one
Marketplace source. Part D requires its own loaded formulary index; commercial listings require recent joined evidence, while plan completeness remains unverified.
What remains is both runtime integration and reach.

- **Medicare beyond Part D.** "Does this doctor take Medicare," and Medicare Advantage as the 2027 federal
  directory and prior-authorization APIs come online.
- **The verification moat, widened.** Corroborate every claim against more independent sources, including
  eventually patient-reported experience, so "in-network" stays *scored, never asserted*.
- **Medicaid managed care**, on the same directory rails.
- **Commercial and employer plans at national scale.** The largest and hardest lane. The registry, resolved
  index URLs, and throughput benchmark exist to size that build honestly before committing to it.

Same target the whole way: source, freshness, and confidence on every claim, ranked on a defensible full
annual cost when the inputs support it. Until then, label narrower estimates and confirmation steps honestly.

---

## 5. Changelog

Canonical build log: [`CHANGELOG.md`](../CHANGELOG.md).

- **October 1, 2026:** bounded synthetic source-pair and pilot-preflight evidence, safer state/ZIP/Medicaid handoffs, cost-share and privacy guards, and a documented Outside-In evaluation protocol. These are technical candidate checks, not UH pilot approval or clinical outcome evidence.
