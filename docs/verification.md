# Vercel version verification

Checked on 30 November 2026 (Asia/Kolkata). Candidate: Sumit Dutiyachand.

| Check | Result | Scope |
|---|---|---|
| Automated regressions | 26 passed under Node 22.23.5 | Analytics, provider/key isolation, safe quota errors, database configuration and reviewer access |
| TypeScript | Passed | Application and server routes |
| Next.js production build | Passed under Node 22.23.5 | Standard Next.js App Router, Node API routes and authentication proxy; webpack build mode |
| Dependency audit | Zero reported vulnerabilities after patching | Next.js 16.4.6 and Zod 4.6.7; AI SDK peer compatibility confirmed; regressions and build rerun |
| Local API integration | 7 grouped checks passed | Authentication, original data, historical cutoff, source provenance, persisted spend edit/recalculation/restoration, exact-once confirmation, invalid operations and independent DB reads |
| Chrome desktop/mobile | Passed | Render, manual task saved across reload, planning edit/recalculation/restoration, error handling, no page overflow and no browser exceptions |
| Real Gemini on the Node server | 4 grouped checks passed across 2 conversations | Performance tool uses current SQL data, task proposal without execution, follow-up acknowledges missing ages, explicit confirmation persists exactly one task |
| Production server restart | Passed under Node 22.23.5 | Saved tasks, real Gemini conversation history, restored spend and planning assumptions survived a fresh server process |
| Git and browser secret scan | Passed | Actual local Gemini/OpenAI keys and reviewer password absent from tracked source files and the browser bundle; credentials and local database ignored |
| Original workbook | Preserved | Byte-identical to the original Cloudflare project's supplied workbook |
| Strategy PDF | Passed | Exactly three pages; confirmed candidate name; revised visual layout. Removed the obsolete private-Sites hyperlink; rendered page pixels unchanged |

Run the regression and production-build checks with `npm test`, `npm run typecheck` and `npm run build`.

For integration checks, start the production app at http://127.0.0.1:3000 with `.env.local` configured, then run `node tests/integration.mjs`. This changes and restores a source spend value and leaves a completed, labelled QA task in the **local** database. The confirmation fixture is explicitly a fixture, not a claimed AI output.

Browser checks use `tests/browser.mjs`, Playwright and installed Chrome. Set `PLAYWRIGHT_MODULE` to an installed Playwright module path if it is not available as a local dependency. The checks leave a labelled local QA task and ignored screenshots in `.review`.

`node tests/live-gemini.mjs` deliberately makes two real model requests and consumes available Gemini quota. The recorded answers and tool results are in `vercel-local-ai-verification.json`. The resulting QA task was explicitly confirmed through the application's mutation endpoint, duplicate confirmation returned 400, and the task was marked done. The earlier Cloudflare product's wider hosted test is retained separately in `cloudflare-ai-verification.json`.

The default Turbopack compiler could not start its internal CSS worker port under this environment's process restrictions. Next.js's supported webpack mode compiled successfully and is selected in package.json for repeatable builds.

## Hosted publication verification

Published at https://campusfest-growth-lab.vercel.app from the public repository https://github.com/SumitDchand/campusfest-growth-lab. Public repository visibility was confirmed through GitHub on 30 November 2026. The patched application commit is `94c5dbe46095abf80698f36e13d5b87f551350cf`; GitHub Actions passed and its push automatically produced Vercel deployment `dpl_E42SoSkxaQBe33Mug3dyqKNBw6L1`. Vercel uses the Hobby plan and a real Turso Starter database in Mumbai, connected to Production. No paid plan was enabled.

Nine grouped checks passed against the deployed URL, with Chrome on desktop and a 390px mobile viewport. Recorded evidence and two real Gemini responses are in [vercel-cloud-verification.json](vercel-cloud-verification.json):

1. The page, API and original workbook reject unauthenticated requests.
2. Hosted state reconciles to 2,050 visitors, 2,800 registrations, INR 274,000 spend and base/stretch forecasts of 3,000/3,600. A completed QA task saved on the first deployment survived the subsequent Git-triggered deployment.
3. A pre-event cutoff shows zero visitors and undefined cost per visitor; People E0010 is Pallavi Joshi at Excel row 11. The downloaded workbook retains SHA-256 `d63f3e013e9a823e28ab0a0587703b2ed4344e443ade185606c2ce3427203469`.
4. A saved source-spend edit increases the total to INR 275,000; restoring it returns the total to INR 274,000. Forbidden fields, cross-origin writes and queries for unavailable ages are rejected.
5. The desktop dashboard renders, and editing capacity through the browser caps both forecasts at 2,500. Original assumptions were restored.
6. A real Gemini request from the browser calls `performance`, compares C02/C04 correctly and calls `propose_task`; no task exists until confirmation.
7. Clicking Confirm task saves one task, which survives reload. Missing explicit confirmation and repeated confirmation are rejected. The verification task was marked done.
8. A follow-up retains campaign context, acknowledges unavailable age data and persists the conversation.
9. Mobile has no horizontal page overflow; Chrome reports no application runtime exceptions. Desktop/mobile screenshots were visually reviewed.

The shared reviewer workspace contains the completed hosted verification tasks and demonstration conversation. All tested source values and planning assumptions were restored. The code blocks local-file database URLs on Vercel and requires a production reviewer password. Local QA records and `.env.local` remain excluded from Git and delivery archives. Preview deployments have not been configured with a database; the submitted URL is Production. Gemini availability remains subject to the user's API quota.

