# GitHub → Vercel deployment

Prepared for Sumit Dutiyachand. Use the `growth-center-vercel` directory as the repository root. Do not upload its parent assignment directory, `.env.local`, `.local`, `.review`, or `node_modules`.

## Published deployment

- Application: https://campusfest-growth-lab.vercel.app
- GitHub: https://github.com/SumitDchand/campusfest-growth-lab (private, branch `main`)
- Vercel project: `sumitdchands-projects/campusfest-growth-lab`, Next.js on Node 22.x, Mumbai functions, Hobby plan.
- Database: `campusfest-growth-lab-db`, Turso Starter ($0/month at provisioning), Mumbai. Connected to Production only; previews require their own database and environment configuration.
- The GitHub repository is connected to Vercel. A push to `main` triggered and successfully completed a production deployment.
- The production URL uses the application's reviewer password. Generated preview/deployment URLs retain Vercel Authentication.
- Hosted dashboard, data updates, Gemini, explicit task confirmation, mobile layout and persistence across redeployment were verified on 30 November 2026. See [verification](verification.md).

The existing reviewer password is the `APP_ACCESS_PASSWORD` value in the owner's ignored local `.env.local`. Share it privately with evaluators and grant access to the private GitHub repository. API keys and database tokens are not reviewer credentials. No paid plan or automatic paid AI fallback was enabled.

## 1. GitHub

Create a private repository named `campusfest-growth-lab` and push this directory. The repository includes the latest three-slide strategy under `submission/Attendee_Growth_Strategy.pdf`, the unchanged workbook, source, tests, and documentation. The `.gitignore` excludes local credentials and databases. The default branch is `main`.

The GitHub Actions workflow uses Node 22 to install locked dependencies, run regression tests, and build Next.js. It requires no API or database secrets.

## 2. Persistent database

Create a database on Turso's free plan. This project uses the official `@libsql/client` client and SQLite-compatible statements. Keep the database URL and authentication token in environment variables.

- [Turso pricing](https://turso.tech/pricing): select the free plan; do not activate a paid plan for this assignment.
- [Turso Vercel integration](https://docs.turso.tech/integrations/vercel): an alternative to manually copying the URL/token.

Required names: `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`. The URL must start with `libsql://` or `https://`. Do not deploy `file:` storage: Vercel's local filesystem is not a persistent database. The app refuses that configuration.

No separate migration command is required. The first authenticated API request creates `documents` and its index, imports source chunks with `INSERT OR IGNORE`, then marks initialization complete. Existing records are never overwritten by a restart. A fresh Turso database starts with the original dataset and plan; it does not copy the earlier Cloudflare workspace's QA tasks or conversation history.

## 3. Vercel

Import the GitHub repository. Select the Next.js framework and Node 22.x. Use the repository root, `npm ci`, `npm run build`, and the default output directory. This project uses Next.js's supported webpack build mode.

Set the variables below before deployment:

| Name | Required value |
|---|---|
| `TURSO_DATABASE_URL` | Hosted database URL |
| `TURSO_AUTH_TOKEN` | Database credential, secret |
| `GEMINI_API_KEY` | Existing Gemini key, secret |
| `GEMINI_MODEL` | `gemini-3.1-flash-lite` |
| `AI_PROVIDER` | `gemini` |
| `APP_ACCESS_PASSWORD` | Long random reviewer password, secret |

Use the Hobby/free account options applicable to your account. This repository does not activate billing or fall back to another AI provider. Quotas remain controlled by Vercel, Turso and Google.

Production uses HTTP Basic authentication. The browser asks for username **reviewer** and the private password. This replaces the original Sites access gate. The app refuses access on Vercel if the password is missing. Share credentials privately with evaluators; never append them to a URL or commit them to GitHub.

For previews, use a separate database if you do not want preview edits to affect the production workspace. Changing environment variables requires a new deployment.

## 4. Verify the published URL

1. Confirm unauthenticated access is blocked; log in with the reviewer credentials.
2. At 20 Apr 2025, verify 2,050 visitors and INR 274,000 net spend.
3. Create a task, reload, and confirm it remains saved.
4. Change a spend record, verify the campaign calculation updates, then restore it.
5. Ask the analyst to compare Paid Social and College Partnerships; inspect supporting evidence.
6. Request a task, confirm it in the UI, then verify exactly one saved task. Ask a follow-up and a question about unavailable age data.
7. Redeploy and confirm saved state remains. Provide evaluators the deployment URL, login details and the three-slide PDF.

The retained Cloudflare verification transcript is prior implementation evidence. It is not a substitute for checking the actual new Vercel deployment and its Turso connection.

## Optional PDF regeneration

The submission PDF is already included; Python is not needed to build or run the app. To edit and regenerate the strategy, install `reportlab` and `pypdf`, set `CAMPUSFEST_FONT_DIR` to a folder containing NotoSans-Regular.ttf, NotoSans-Bold.ttf, DejaVuSans.ttf and DejaVuSans-Bold.ttf, then run `python scripts/make_strategy_visual.py`. The script reads the same analytics functions and writes a review copy under `.review/visual-draft`. Inspect the rendered pages before replacing the submission PDF. Set `CAMPUSFEST_SITE_URL` only after the actual published URL has been verified.

