# Vercel version verification

Checked on 30 November 2026 (Asia/Kolkata). Candidate: Sumit Dutiyachand.

| Check | Result | Scope |
|---|---|---|
| Automated regressions | 26 passed under Node 22.23.5 | Analytics, provider/key isolation, safe quota errors, database configuration and reviewer access |
| TypeScript | Passed | Application and server routes |
| Next.js production build | Passed under Node 22.23.5 | Standard Next.js App Router, Node API routes and authentication proxy; webpack build mode |
| Local API integration | 7 grouped checks passed | Authentication, original data, historical cutoff, source provenance, persisted spend edit/recalculation/restoration, exact-once confirmation, invalid operations and independent DB reads |
| Chrome desktop/mobile | Passed | Render, manual task saved across reload, planning edit/recalculation/restoration, error handling, no page overflow and no browser exceptions |
| Real Gemini on the Node server | 4 grouped checks passed across 2 conversations | Performance tool uses current SQL data, task proposal without execution, follow-up acknowledges missing ages, explicit confirmation persists exactly one task |
| Production server restart | Passed under Node 22.23.5 | Saved tasks, real Gemini conversation history, restored spend and planning assumptions survived a fresh server process |
| Git and browser secret scan | Passed | Actual local Gemini/OpenAI keys and reviewer password absent from all 44 upload files and the browser bundle; credentials and local database ignored |
| Original workbook | Preserved | Byte-identical to the original Cloudflare project's supplied workbook |
| Strategy PDF | Passed | Exactly three pages; confirmed candidate name; revised visual layout. Removed the obsolete private-Sites hyperlink; rendered page pixels unchanged |

Run the regression and production-build checks with `npm test`, `npm run typecheck` and `npm run build`.

For integration checks, start the production app at http://127.0.0.1:3000 with `.env.local` configured, then run `node tests/integration.mjs`. This changes and restores a source spend value and leaves a completed, labelled QA task in the **local** database. The confirmation fixture is explicitly a fixture, not a claimed AI output.

Browser checks use `tests/browser.mjs`, Playwright and installed Chrome. Set `PLAYWRIGHT_MODULE` to an installed Playwright module path if it is not available as a local dependency. The checks leave a labelled local QA task and ignored screenshots in `.review`.

`node tests/live-gemini.mjs` deliberately makes two real model requests and consumes available Gemini quota. The recorded answers and tool results are in `vercel-local-ai-verification.json`. The resulting QA task was explicitly confirmed through the application's mutation endpoint, duplicate confirmation returned 400, and the task was marked done. The earlier Cloudflare product's wider hosted test is retained separately in `cloudflare-ai-verification.json`.

The default Turbopack compiler could not start its internal CSS worker port under this environment's process restrictions. Next.js's supported webpack mode compiled successfully and is selected in package.json for repeatable builds.

## Remaining publication checks

GitHub push, Vercel deployment and a real hosted Turso connection are not yet verified. The Vercel CLI's saved authentication was expired when checked, and the GitHub/Vercel integrations were not connected. Local tests used libSQL's persistent file transport; they are not evidence that a cloud database has been provisioned. Once accounts and database credentials are connected, verify the deployed URL and persistence across a redeployment before treating publication as complete.

The code blocks local-file database URLs on Vercel and requires a production reviewer password. The production database starts with the original dataset and plan; local QA records and `.env.local` are excluded from Git and delivery archives.

