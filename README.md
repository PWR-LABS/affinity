# [affinity.]

**[PWR] LABS product lane** — nationwide Medicaid navigation plus ACA Marketplace plan comparison: get to the right state coverage decision, then compare net premiums and what the Marketplace reports about *your* doctors and *your* medications. Confirm coverage before enrolling.

**Vision:** [`docs/AFFINITY_PRODUCT_VISION.md`](docs/AFFINITY_PRODUCT_VISION.md) · **Doctrine:** [`docs/PRODUCT_DOCTRINE.md`](docs/PRODUCT_DOCTRINE.md) · **Outside-In evaluation:** [`docs/PILOT_EVALUATION.md`](docs/PILOT_EVALUATION.md) · **Changelog:** [`CHANGELOG.md`](CHANGELOG.md)
**Claude Code entry:** [`CLAUDE.md`](CLAUDE.md)
**2027 support, live November 3, 2026:** explicit 2026/2027 selection, year-specific routing and quote context are deployed. The verified CMS catalog currently selects 2027 by default. [Activation evidence](docs/evaluation/2026-11-03-updater-activation.md) records the responding release and source-pair checks; the earlier [readiness audit](docs/PLAN_YEAR_2027_READINESS.md) and [candidate record](docs/evaluation/2026-11-03-plan-year-candidate.md) remain historical evidence.
**Freshness updater:** the [updater](docs/FRESHNESS_UPDATER.md) derives accepted years/default/routing from validated CMS data, enforces expiry, and runs daily catalog and policy-source checks in GitHub Actions. The first manually dispatched cloud run passed, including deployed-release readback. Policy meaning requires review, and employer/Medicare indexes remain separate source contracts.

**guru development checkpoint:** the guru-first conversational workspace carries recent history and shared context, proposes edits/checks for confirmation, explains server-resolved evidence, and visibly supersedes earlier claims when inputs or source facts change. Local browser checks, the eight-case real-model exercise and two targeted repair probes are recorded; the private interactive walkthrough remains an acceptance gate. Public connected AI is off by default; recurring allowance and deployment are separate decisions. [Workspace contract](docs/GURU_WORKSPACE.md) · [State-contract repair and synthetic checks](docs/evaluation/guru-state-contract-repair.md) · [Conversation demo and remaining gates](docs/evaluation/2026-11-09-guru-conversation-demo.md) · [Three-model baseline](docs/evaluation/2026-11-09-guru-model-benchmark.md).

**Bucket:** green healthcare/biotech family. Brand accent green `#2d9c4a`.

## The wedge

Provider networks and formularies can change or disagree across sources. If you trust an "in-network" label blindly, you may choose a plan that does not work for your care. The live [affinity.] ACA board identifies Marketplace-reported matches and tells users what to confirm before enrollment. Independent issuer-file reconciliation exists in the tested engine, but is not yet wired into the public ACA experience. The board shows net monthly and annual premiums, deductibles, and out-of-pocket maximums; it does not yet estimate full annual care spending.

## Repo map

| Path | Role |
| --- | --- |
| `src/lib/provenance.ts` | The doctrine in code — every coverage answer carries source + freshness + confidence |
| `src/lib/marketplace/` · `src/lib/mrf/` | Marketplace API client · issuer machine-readable-file layer |
| `src/lib/medicaid/` · `src/app/medicaid/` | Official state application directory · nationwide change desk, with NY/OH watches |
| `src/lib/reconcile.ts` | API↔MRF reconciliation — the network-truth moat |
| `src/lib/matching/` | M1 — per-plan doctor in-network + drug formulary matching, ranked by coverage |
| `src/lib/cost/` | M2 — subsidy (PTC + CSR) + expected OOP + drug costs → rank by **true annual cost** |
| `src/lib/verify/` | M3 — graded network-confidence + freshness + the "what to confirm" checklist |
| `src/lib/decision/` · `src/app/` · `src/components/` | Live web shell: source-reported coverage and premium-led ACA board; the true-cost board remains a tested engine, not a live consumer result |
| `render.yaml` | Render web-service blueprint → **affinity.pwr-labs.ai** (web only, no desktop) |
| `prisma/schema.prisma` | `Profile` / `Plan` / `CoverageClaim` spine |
| `scripts/eval-*.ts` | Headless eval gates (`eval:m0-smoke`, `eval:api-mrf-diff`, `eval:production-readiness`) |
| [`docs/AFFINITY_PRODUCT_VISION.md`](docs/AFFINITY_PRODUCT_VISION.md) | Product vision + M0–M5 roadmap |
| [`docs/PRODUCT_DOCTRINE.md`](docs/PRODUCT_DOCTRINE.md) | Operating manual + non-negotiables |
| [`CHANGELOG.md`](CHANGELOG.md) | Build log / changelog |
| [`docs/COMPLIANCE_NOTES.md`](docs/COMPLIANCE_NOTES.md) | Legal / regulatory / data notes |
| [`docs/PILOT_EVALUATION.md`](docs/PILOT_EVALUATION.md) | Synthetic-first Outside-In protocol and gates before any UH-sponsored use |

## Quickstart (app)

```bash
cd affinity
npm install                        # installs deps + generates the Prisma client
cp .env.example .env               # optional for the engines; see ".env walkthrough" below
npm run typecheck                  # tsc --noEmit
npm run eval:production-readiness  # the gate: unit suite + eval gates, green out of the box
npm run dev                        # local app → http://localhost:3000  (health: /api/health)
```

The engines (matching, true-cost, verification) run against **deterministic fixtures** with no API key,
so the full gate is green on a fresh clone. A local Postgres is optional — the health route and evals
degrade gracefully without `DATABASE_URL`:

```bash
npm run db:up            # docker compose: Postgres 16 on :5432
npm run db:migrate:dev   # apply the Profile/Plan/CoverageClaim schema
```

Run an individual milestone gate: `npm run eval:api-mrf-diff` (the moat) · `eval:match` (M1) ·
`eval:cost` (M2) · `eval:verify` (M3) · `eval:live-dryrun` (live wiring, mocked) · `npm test` (unit suite).

### .env walkthrough → going live

Everything above works on fixtures. To run the **moat + matching + cost against your real rating area**,
set these in `.env` (all documented inline in [`.env.example`](.env.example)):

| Variable | What it unlocks |
| --- | --- |
| `MARKETPLACE_API_KEY` | Live plan/provider/drug/eligibility data (free key, `developer.cms.gov/marketplace-api`; CMS postponed the October 26, 2026 rotation to a date TBD in 2027). Flips the moat + match evals from fixture to **LIVE**. |
| `AFFINITY_EVAL_ZIP`, `AFFINITY_EVAL_NPIS`, `AFFINITY_EVAL_RXCUIS` | Your ZIP + your doctors' NPIs + your meds' RxCUIs — the household to match. |
| `AFFINITY_EVAL_MRF_PROVIDERS_URL`, `AFFINITY_EVAL_MRF_DRUGS_URL` | One issuer's `providers.json` / `drugs.json` — the second source the API is diffed against. |
| `AFFINITY_EVAL_INCOME`, `AFFINITY_EVAL_AGES` | Household income + ages for the subsidy/true-cost estimate. |

Then `npm run eval:api-mrf-diff` and `npm run eval:match` run the real reconciliation for your plans.
Before trusting any dollar figure, see [`docs/COMPLIANCE_NOTES.md`](docs/COMPLIANCE_NOTES.md) (subsidy
constants are `verify: true`; the live API APTC/CSR is authoritative).

## Deploy → affinity.pwr-labs.ai

The web process and Marketplace tools can run independently of Postgres. Employer lookups,
Medicare drug checks and connected guru require the database. [`render.yaml`](render.yaml)
uses the process-only `/api/health` check so database maintenance leaves the independent tools
available. Use `/api/health?db=1` to check the database, or `/api/health?deep=1` to also check
the Marketplace API. The dependency checks return 503 when a checked dependency fails.
New releases still require Postgres for their startup schema checks.

1. Render → **New → Blueprint** → point at `PWR-LABS/affinity`. It builds (`npm ci --include=dev && npm run build`)
   and serves (`npm run start`), health-checked at `/api/health`.
2. In the service&rsquo;s env, set **`MARKETPLACE_API_KEY`** (the free key; follow CMS rotation notices—the
   October 26, 2026 rotation is postponed to a date TBD in 2027).
3. Service **Settings → Custom Domains** → add `affinity.pwr-labs.ai`; add a **CNAME** on `pwr-labs.ai` → the
   Render hostname.
4. **Before public launch:** email the Marketplace API team (marketplace-api@cms-provider-directory.uservoice.com)
   to confirm public-free-consumer use + attribution (see [`docs/COMPLIANCE_NOTES.md`](docs/COMPLIANCE_NOTES.md)).

Live, the tool is: **/** the Medicaid-or-Marketplace eligibility check · **/medicaid** the 50-state + D.C.
application, renewal, and rule-change desk · **/plans** the doctor/drug-aware plan
board · **/verify** the readiness-gated employer doctor checker · **/verify/medicare-drug** the readiness-gated
CMS Part D formulary shortlist and exact-plan checker · **/how-it-works**. Free, neutral, no accounts, no
stored PII.

## Doctrine

Live doctrine: **[[affinity.] product doctrine](https://rna.pwr-labs.ai/affinity)**.

Part of the **[PWR] LABS** portfolio — the green **biotech + healthcare** family, on the shared **[nucleus.]** design language.
