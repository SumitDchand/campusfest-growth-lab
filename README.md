# CampusFest Growth Lab

RISA Growth APM assignment, **Challenge A: Attendee Growth**. Prepared by **Sumit Dutiyachand**.

**Live application:** https://campusfest-growth-lab.vercel.app · **Source:** https://github.com/SumitDchand/campusfest-growth-lab

Reviewer username: **reviewer**. The password is shared privately. The GitHub repository is public; evaluators can browse the source without an invitation. Hosted verification completed on 30 November 2026; results and real Gemini responses are recorded in [the verification report](docs/verification.md).

This repository is the **GitHub / Vercel version**: standard Next.js, a persistent Turso database, and a Gemini analyst using current application data. The original Cloudflare/Sites checkout is separate.

## Submission files

- `submission/Attendee_Growth_Strategy.pdf`: the revised visual strategy, exactly three slides.
- This README: reasoning, assumptions, calculations, sources and setup.
- `public/source/Attendee-Dataset.xlsx`: the unchanged original workbook, also downloadable inside the app.
- `docs/DEPLOYMENT.md`: GitHub and Vercel setup, environment variables and reviewer access.

The app includes dated analytics, campaign management, saved tasks, editable source records, planning scenarios, persistent conversations, tool-call evidence and explicit confirmation before an AI proposal creates a task.

## Local setup

Use Node 22.18 or later in the 22.x release line.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The default local SQLite database lives in ignored `.local/campusfest.db` and survives restarts. The first API request creates the schema and seeds the unchanged source; later requests preserve saved edits.

Add your Gemini key to `.env.local` to enable the analyst:

```dotenv
AI_PROVIDER=gemini
GEMINI_API_KEY=your_private_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

No provider keys belong in GitHub, browser code, screenshots or the PDF. The app never silently switches from Gemini to a paid provider. Optional OpenAI support requires an explicit provider setting. Gemini free-tier eligibility and quotas depend on the Google account: https://aistudio.google.com/docs/pricing#gemini-3.1-flash-lite.

## Deploy to Vercel

Import this repository as a **Next.js** project. Use its root directory, `npm ci`, and `npm run build`; leave the output directory at the Next.js default. Select Node 22.x.

Set these server-side environment variables for the deployment:

| Variable | Value |
|---|---|
| `TURSO_DATABASE_URL` | Hosted `libsql://...` or `https://...` database URL |
| `TURSO_AUTH_TOKEN` | Database token; secret |
| `GEMINI_API_KEY` | Your Gemini key; secret |
| `AI_PROVIDER` | `gemini` |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` |
| `APP_ACCESS_PASSWORD` | Long random reviewer password; secret |

Use the Turso free plan or its Vercel integration. A local SQLite file is deliberately rejected on Vercel because it cannot preserve data between deployments. The app initializes a fresh hosted database on first use. Use a separate preview database if previews must not share production data.

The production workspace uses HTTP Basic authentication to preserve private reviewer access independently of ChatGPT. Username: **reviewer**. Share the password privately with evaluators. The site refuses to open on Vercel if that password has not been configured. Never put the password in this README or a Git remote URL. Anyone with the password can edit the shared demo workspace; this is not a multi-user permissions system.

## Checks

```sh
npm test
npm run typecheck
npm run build
npm run start
```

The API integration and browser checks are described in `docs/verification.md`. Local output and databases are ignored. A first deployment is complete only after checking the actual Vercel URL against the hosted database.

## Assignment and scoring map

| Weight | Requirement | Evidence in this draft |
|---|---|---|
| 20% | Ambition and quantitative reasoning | Slide 1, editable Growth plan, formulas and sensitivity below |
| 20% | Five creative bets, prioritization and tradeoffs | Slide 2, five ranked initiatives, costs, owners, pilot caps and explicit deprioritization |
| 15% | Experimentation and adaptability | Slide 3 and initiative cards with sample gates, scale/change/stop rules and actions |
| 20% | Dashboard and execution functionality | Date snapshots, funnel, campaign costs, CSV export, saved tasks/notes, source edits and audit log |
| 20% | Embedded AI utility | Current-data tools, conversation history, evidence inspector, confirmed task execution and honest handling of unavailable fields |
| 5% | Ownership and communication | This README, original dataset, source manifest, code, tests and reference/reuse research |

## Data model and calculation contract

Source: `public/source/Attendee-Dataset.xlsx`, SHA-256 and sheet counts in `data/source-manifest.json`. It contains 11 tabs. Both workbook guide tabs are retained. Records are synthetic; this is not observed research about real college students. The source covers 15 January–20 April 2025; festival dates are 12–13 April 2025. This old source period is intentionally separate from the future Bengaluru planning scenario.

- Join `People.person_id` to registrations, engagement and check-ins. Display names are not keys.
- Deduplicate identical stable `activity_id`, `history_id` and `event_id` values. Distinct admission attempts can still belong to the same visitor.
- Treat Excel's timezone-naive date values as local Asia/Kolkata times, per the workbook guide. A selected date includes its whole day. Compare source local ISO strings with the local end-of-day cutoff; do not convert them to the browser timezone.
- For registration status and goals, choose the latest eligible full-state history. Future statuses, goals and admissions must not leak backward.
- **Identified external people:** distinct eligible `person_id` with `person_type=external` and first-seen time by the cutoff. This includes walk-ins once they first appear.
- **Registered external people:** distinct external IDs with a registration by the cutoff. Cancelled and waitlisted registrations remain registrations. Confirmed count uses latest eligible status.
- **Verified visitors:** distinct external IDs with at least one `result=admitted` and `verification=verified` check-in by the cutoff. Deduplicate across scanners, manual records and both days. Exclude internal, staff and test identities.
- **Registration-to-attendance:** registered external people who attended / registered external people. Exclude walk-ins from the numerator. Current confirmation is not required for a valid observed admission.
- **Campaign attribution:** registration-source campaign, not every interaction or current status. Visitors without a registration remain unattributed. Do not count them as zero-cost organic acquisitions.
- **Net spend:** sum deduplicated posted `marketing_spend_inr`, including negative vendor credits on their posting date. No draft requests or tax model is present.
- **Cost per verified attendee:** attributable net campaign spend / campaign-attributed distinct verified visitors. Before admissions, undefined (`—`), not zero. Whole-event cost includes spend over all visitors; label this different denominator.
- Impressions, clicks, reach, sessions and form starts are anonymous event/platform observations. They are available in the explorer and tool results. They are not a globally unique-person funnel. Repeated reach cannot be summed into a market-size claim.

### Reconciliation anchors

At 20 Apr 2025: 3,625 external identities, 2,800 external registrations, 2,500 currently confirmed, **2,050 unique verified external visitors** = 1,925 registered visitors + 125 walk-ins. Registered show-up = 1,925 / 2,800 = **68.75%**. Net spend = **INR 274,000**. Whole-event cost/visitor = 274,000 / 2,050 = **INR 133.66**. Revised goal = 2,200, achievement 93.18%, shortfall 150.

At 11 Apr: zero actual visitors and INR 276,500 spend. At 12 Apr: 1,430 cumulative visitors. At 13 Apr: 2,050 cumulative visitors. Credits on 16 and 18 Apr reduce net spend by INR 2,500. At 14 Mar the visitor goal is 1,800; at 15 Mar it becomes 2,200.

| Campaign | External registrations | Verified registered visitors | Show-up | Net spend INR | Cost/visitor INR |
|---|---:|---:|---:|---:|---:|
| Campus Ambassadors | 520 | 390 | 75.00% | 42,000 | 107.69 |
| Paid Social | 680 | 340 | 50.00% | 93,000 | 273.53 |
| Creator Partners | 350 | 175 | 50.00% | 59,000 | 337.14 |
| College Partnerships | 450 | 385 | 85.56% | 31,000 | 80.52 |
| Student Referrals | 350 | 275 | 78.57% | 19,000 | 69.09 |
| Organic Search | 250 | 195 | 78.00% | 14,000 | 71.79 |
| Community Groups | 200 | 165 | 82.50% | 16,000 | 96.97 |

Raw check-ins contain 3,390 rows, 3,370 distinct admission events and 3,250 eligible external admission events; none of those numbers equals unique visitors. People contains 3,685 identities including 60 non-external identities. The regression tests protect these distinctions.

## Bengaluru growth model and assumptions

Bengaluru is our proposed Tier 1 location, not the historical event's supplied city. A metro-accessible venue and relevant college clubs make a plausible, testable distribution strategy. [BMRCL's Metro Parking Policy](https://www.bmrc.co.in/pd/FinalMetroParkingPolicy02-04-2026.pdf), PDF pp.5–7 (printed pp.3–5), documents metro connectivity and first/last-mile constraints. It supports transport context, not our audience estimates or a causal attendance claim. A route and last-mile audit must precede venue commitment.

The plan assumes eight weeks, six leads, 20 college captains, INR 300,000 marketing budget and capacity for 4,000 distinct visitors across two days. Capacity is a planning ceiling, not a venue certification; separately validate safe simultaneous occupancy and day-level admissions. There is no paid-ticket/revenue model in the source.

| Exclusive credited cohort | Reach quota | Base conversion | Base registrations | Stretch registrations | Base visitors at 80% | Budget INR |
|---|---:|---:|---:|---:|---:|---:|
| College clubs | 10,000 | 12.5% | 1,250 | 1,500 | 1,000 | 90,000 |
| Friends/referrals | 10,000 | 10% | 1,000 | 1,200 | 800 | 70,000 |
| High-intent search | 5,000 | 12.5% | 625 | 750 | 500 | 45,000 |
| Interest communities | 4,000 | 12.5% | 500 | 575 | 400 | 35,000 |
| Consented drop-offs | 1,000 | 25% | 250 | 300 | 200 | 20,000 |
| Total | 30,000 | 12.08% blended | 3,625 | 4,325 | 2,900 | 260,000 |

Add 100 base / 140 stretch walk-ins and hold INR 40,000 reserve. Base = min(4,000, 3,625 × 0.80 + 100) = **3,000**. Stretch = min(4,000, 4,325 × 0.80 + 140) = **3,600**. Cost per total visitor using the entire budget is INR 100 base and INR 83.33 stretch. Downside show-up of 65% gives 2,456 rounded visitors. If reachable volume reaches only 75% of quota with base rates, arrivals = 3,625 × .75 × .80 + 100 = 2,275. Integer forecasts are rounded once after aggregation.

These are ambition cases, not fitted statistical forecasts. Base growth vs history is 46.34%, stretch 75.61%. An 80% show-up target is 11.25 percentage points above the historical whole registered population; peer, search and community cohorts suggest a plausible benchmark, but do not prove the target. A voluntary arrival commitment, useful programme, calendar reminders and travel coordination apply across initiatives. Test these mechanics instead of assuming a fixed uplift.

Reach quotas are operational targets, not researched unique market sizes. Before launch, secure captains for 20 colleges and verify opt-in distributions; the initial target is 500 eligible reachable club prospects per college. Referral, search and community quotas require separate access checks. Use person IDs and one acquisition credit to deduplicate. Recovery is a reassigned credit for otherwise-unconverted people, not extra credit on an existing registration. If exclusivity cannot be maintained, reduce the model's contributions. At 10% duplicated planned registrations, base arrivals fall to 2,710. Do not add these future forecast totals to historical visitors.

The five contributions are **modelled attributed output**, not measured incremental effects versus a no-marketing counterfactual. Incrementality requires holdouts. For rescue, randomize 400 consented unconverted people 1:1, compare completion rates, then compare verified arrival outcomes at event end. A five-point lift threshold is a directional decision gate; a 200-person arm is not a universal significance guarantee. Document confidence intervals before making a causal claim.

ICE is our arithmetic mean of Impact, Confidence, Ease on 1–10 judgment scales: (9,8,7)=8.0; (8,7,8)=7.67; (7,7,8)=7.33; (6,7,7)=6.67; (5,5,8)=6.0. Impact reflects planned visitor contribution, confidence weighs historical fit and evidence, ease weighs delivery effort. Allocation and ranking are managerial choices. Pilot caps (10k/8k/5k/5k/2k) are included in campaign budgets. The remaining budget releases only after scale gates. Three provisional implementation dependencies: confirmed venue/programme, volunteer capacity, and consent/attribution instrumentation.

## Research and writing approach

Background reading (guidance only): *Influence: The Psychology of Persuasion*; *Hacking Growth* (summary); *Lean Analytics* (summary).

The submitted strategy is supported by the supplied dataset, explicit planning assumptions and testable campaign decisions. ICE scores, forecasts and pilot thresholds are our judgments. The three-slide PDF uses audience bars, base/stretch funnel diagrams, ranked contribution bars and an experiment decision sheet. Visual layout research drew on the official CBS first-place Boozt (2024) and L’Oréal (2026) decks and Stanford’s presentation guidance; their business claims and artwork were not reused. Sources: https://www.casecompetition.com/library/ and https://oralcommprogram.stanford.edu/presentation-and-delivery/visuals-and-powerpoint.

## Architecture, reuse and security boundary

React + TypeScript with Next.js App Router on Vercel. A Turso/libSQL database stores durable records. A `documents` table stores source chunks, plan, campaign status, tasks, chat, pending proposals and audit entries. Source chunks hold up to 500 rows to preserve raw workbook content and exact row provenance. This small-data design avoids an unnecessary warehouse; a larger production application should normalize source tables and add indexed queries.

`lib/analytics.ts` is the common metric contract. `lib/store.ts` persists and bootstraps records. `/api/state` calculates current state; `/api/mutate` validates allowed writes; `/api/chat` connects the model to approved tools. The database is the runtime source of truth. Imported seed data is only initialization input. This is a private single-workspace application; do not publish public write routes without adding role-based access and quotas.

Actual reuse: `ai@6.0.339` and `@ai-sdk/openai@3.0.147` and `@ai-sdk/google@3.0.152` from the locked dependency graph, Apache-2.0. The SDK handles model transport, typed tool calls, multi-step responses and errors. No independent model training. See [five-repository research and ranking](docs/github-research.md) and [third-party notices](THIRD_PARTY_NOTICES.md). The other projects informed patterns but their code was not copied.

AI tools: `performance` (date-aware metrics), `source_query` (allowlisted table and validated field operations, capped rows), `execution` (current tasks and campaign notes), `planning` (assumptions and calculated forecast), `propose_task` (pending draft only). No arbitrary generated SQL, shell, file access, or direct task-write tool. Important arithmetic is computed by the backend. Conversation history persists, and the selected reporting date/current snapshot are refreshed for every request. The UI waits for a completed response, not token streaming. Evidence tool results remain inspectable.

Confirmation uses a separate validated endpoint. It writes a deterministic task ID and resolves the proposal in one database batch, preventing duplicate tasks from retries. Reject and missing/unconfirmed proposals do not execute. A direct manual task form is an explicit user action. Writes enforce same-origin requests; source editing is restricted to spend, targets, registration status, and admission result/verification. Text content renders through React, not raw HTML. No secret is bundled in the client.

## Evaluator walkthrough

1. Open Overview at 20 Apr. Check 2,050 visitors, 2,800 registrations, INR 274,000 spend. Export campaign CSV.
2. Change to 11 Apr. Attendance must become zero and cost per visitor unavailable. Switch between 14 and 15 Mar to inspect the goal change.
3. Compare College Partnerships (385 visitors, INR 80.52/visitor) with Paid Social (340, INR 273.53). Do not infer causation from those cohorts.
4. Data room: Daily Marketing → activity_id `AD-C01-0125`. Record original spend, add INR 1,000, save. Whole-event spend increases to INR 275,000. Restore the original value after the test. Duplicate stable IDs must remain deduplicated.
5. Growth plan: reduce capacity to 2,500. Base and stretch both cap at 2,500. Restore 4,000. Reduce total budget to expose over-allocation; the app must not hide it.
6. AI analyst: ask “Why is Paid Social underperforming?” Then “Compare it to College Partnerships.” Ask for a task with owner and deadline. Inspect evidence, confirm the draft and verify it on the Campaigns board after reload.
7. Repeat the spend edit and ask the analyst for the same cost metrics. It must use new database values. Ask “What is the age breakdown?” It must acknowledge no age field, not invent demographics.
8. Test a pre-event question, a person-ID lookup, invalid IDs, invalid field edits, and a proposal without `confirm:true`. Try confirming twice: one task only.

## Verification

See `docs/verification.md` for local and hosted checks of this Vercel version. The published Vercel app passed nine grouped browser/API checks, including two real Gemini conversations and persistence across a Git-triggered redeployment; evidence is in `docs/vercel-cloud-verification.json`. The earlier Cloudflare-hosted product passed twelve Gemini checks across seven conversations; its historical evidence is retained separately in `docs/cloudflare-ai-verification.json`.
