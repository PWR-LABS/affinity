# [affinity.]

**[affinity.]** helps people navigate Medicaid, compare ACA Marketplace plans, and check what published sources say about their doctors, medications, and coverage. It is free and neutral. Start with [guru](https://affinity.pwr-labs.ai/) for a guided next step or go directly to the relevant tool.

[Product vision](docs/AFFINITY_PRODUCT_VISION.md) · [Product doctrine](docs/PRODUCT_DOCTRINE.md) · [Outside-In evaluation](docs/PILOT_EVALUATION.md) · [Changelog](CHANGELOG.md) · [Claude Code entry](CLAUDE.md)

## What the public app supports

| Start here | What you can do |
| --- | --- |
| [guru](https://affinity.pwr-labs.ai/) | Work through Discover, Coverage, Compare, and How in a guided workspace. It shares your choices across the site and uses them to suggest a next step. |
| [Discover](https://affinity.pwr-labs.ai/discover) and the [Medicaid desk](https://affinity.pwr-labs.ai/medicaid) | Find official application and renewal routes for all 50 states and D.C. and see the New York and Ohio policy watches when their review is current. Screening gives estimates where the official feed supports them. Your state makes the eligibility decision, and your notice controls your deadline. |
| [Coverage](https://affinity.pwr-labs.ai/verify/my-coverage) | Find official Ohio insurer member portals. With qualifying source data, [check issuer-file listings for an employer plan](https://affinity.pwr-labs.ai/verify) or use the [Medicare Part D formulary tools](https://affinity.pwr-labs.ai/verify/medicare-drug). Confirm the exact plan and your own coverage with the insurer. |
| [Compare](https://affinity.pwr-labs.ai/plans) | Compare Marketplace-reported doctor and medication matches, estimated net monthly and annualized premiums, deductibles, and out-of-pocket maximums. Annualized premium excludes care spending. |
| [How](https://affinity.pwr-labs.ai/how-it-works) | Find out what to confirm with the state, Marketplace, insurer, or provider before you act. |

### Optional connected guru

Guided mode works without a model. If you select **Use connected guru** and send a request handled by connected mode, recent chat, confirmed workspace inputs, and relevant tool evidence are sent through [affinity.] to OpenAI for text guidance. You confirm suggested edits and checks. Supported Ohio policy questions use reviewed answers in either mode. If connected mode is unavailable, guided mode remains available.

The app does not require an account or save household answers or guru transcripts. The connected-mode fair-use ledger keeps limited request, usage, and pseudonymous browser and network records. Provider handling follows its own policies. [Privacy and data flow](https://affinity.pwr-labs.ai/privacy)

### Source and coverage limits

The Marketplace catalog provides year and routing metadata for 2026 and 2027 and selects the verified default when current. Expired metadata pauses supported estimates and points to official services. Medicaid policy summaries, employer files, and Part D indexes have separate review or readiness requirements. Consult the live [Sources and freshness](https://affinity.pwr-labs.ai/sources) page or [status endpoint](https://affinity.pwr-labs.ai/api/freshness).

The public ACA board reports the Marketplace feed. Independent issuer reconciliation, full annual care-cost ranking, and coverage grades are tested engine capabilities. Employer evidence is limited to selected sources and exact listings. Missing or stale evidence stays unknown. Part D listings are source-reported and depend on which formulary data are loaded. Check your exact plan, dates, provider, and medication with the appropriate official source before enrolling or changing coverage.

### Release checkpoints

- **November 3, 2026:** Year-specific 2026/2027 routing and quote context shipped, with 2027 selected by the verified catalog at activation. [Activation evidence](docs/evaluation/2026-11-03-updater-activation.md) · [Readiness audit](docs/PLAN_YEAR_2027_READINESS.md)
- **November 15, 2026:** Public guided and optional connected text guru shipped with fair-use and spend controls. The release record documents bounded hosted checks from that date. [Release evidence](docs/evaluation/2026-11-15-guru-release.md)
- **December 8, 2026:** The shared-network allowance rose to 20 attempts per rolling minute. Each ordinary browser still has a 10-attempt rolling-minute limit, and longer-window and site limits also apply. [Shared-network change](https://github.com/PWR-LABS/affinity/pull/66)
- **December 14, 2026:** The Medicaid desk and both guru modes began sharing reviewed Ohio work-rule transition language and separate next steps for notices, first-time applications, and Marketplace enrollment dates. [Ohio guidance change](https://github.com/PWR-LABS/affinity/pull/68)

The [freshness updater](docs/FRESHNESS_UPDATER.md) documents catalog verification and policy-source checks. Model benchmarks and earlier conversation exercises remain dated evaluation evidence. [Conversation evaluation](docs/evaluation/2026-11-09-guru-conversation-demo.md) · [Model benchmark](docs/evaluation/2026-11-09-guru-model-benchmark.md)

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
npm install                        # installs app deps and generates the Prisma client
npm ci --prefix tools/tic-ingest    # installs dependencies for issuer-ingest tests
cp .env.example .env               # optional for the engines; see ".env walkthrough" below
npm run typecheck                  # tsc --noEmit
npm run eval:production-readiness  # full gate, including the checked-in catalog’s freshness
npm run dev                        # local app → http://localhost:3000  (health: /api/health)
```

The matching, cost, and verification engines can run against **deterministic fixtures** without an API key. The full readiness gate also checks catalog freshness and fails if the receipt is overdue. A local Postgres is optional for the fixture checks:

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

Production follows the repository’s `main` branch. Use a pull request for changes and verify the responding release separately after an application deployment. For docs-only merges, put `[skip render]` in the commit message that reaches `main`. [Render deploy documentation](https://render.com/docs/deploys#skipping-an-auto-deploy)

## Doctrine

Live doctrine: **[[affinity.] product doctrine](https://rna.pwr-labs.ai/affinity)**.

Part of the **[PWR] LABS** portfolio — the green **biotech + healthcare** family, on the shared **[nucleus.]** design language.
