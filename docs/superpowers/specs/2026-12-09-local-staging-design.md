# Local staging instance — design

Status: approved for implementation (rev 2, after three independent reviews) · Date: 2026-12-09 ·
Branch: `staging` · Line numbers as of `ffea94b`.

## 1. Intent

A copy of the scanner (scan + lab, this repo) that runs on a developer laptop with `npm run dev:staging`,
so new features and fixes can be tried quickly before they ship. It has its own env file, and nothing in
it redirects to, calls, or sends people to the live app (audit.cxo.studio, cxo.studio/scan,
portal.cxo.studio). The *code* differs between staging and live, not the data: staging uses the live
Supabase database.

### Owner decisions

| Topic | Decision |
|---|---|
| Purpose | Test own changes, iterate faster on scanner and lab work |
| Where it runs | Locally only (`npm run dev:staging`); no hosted staging |
| Database | Same live Supabase project (tables and storage buckets) |
| Email | Logged on staging (console + HTML file), never sent |
| Stripe | Test-mode keys on staging; production ignores staging checkouts (guard, since prod's Stripe mode is unconfirmed) |
| ClickUp | Same live credentials; real tasks acceptable |
| Airtable | Same live key; lab promote/rewrite/drafts write to the live checklist |
| URLs | Base URLs from the env file; no automatic redirect to live |
| Website info pages (`/call`, `/privacy`, `/checklist`) | Link to the live cxo.studio pages (links a tester clicks, not redirects) |
| Non-test emails on staging | Allowed, but staging skips the scan-limit, offer-clock and admin-leads writes |
| Lab scoreboard | Staging scans visible in the lab, marked "staging", excluded from scoreboard, Airtable sync and snapshot export |
| Approach | One settings module reads base URLs and `APP_ENV` from env; production unchanged when unset |

### Goals

- G1. `npm run dev:staging` starts a working scanner on `http://localhost:<port>/scan` with only
  `.env.staging` filled in.
- G2. Free scan, results page, lab, and a Stripe test-mode paid report all work locally.
- G3. Nothing on staging redirects to, calls, or links into the live *app* (audit, cxo.studio/scan/*,
  portal). Only the three website info pages may be linked (owner decision).
- G4. No email leaves the laptop on staging.
- G5. Production behaves exactly as today when the new variables are unset.
- G6. Staging and production can't make each other misbehave through the shared database or Stripe.

### Non-goals

Hosted staging; a separate database; running the cxo.studio website locally; receiving Cal.com and
Shopify OAuth callbacks locally; fixing the pre-existing issues in §13.

### Anti-goals

- A real lead or customer receives an email, or misses one, because of staging.
- A production build or runtime ends up with a localhost URL, or with `APP_ENV=staging`.
- Staging runs with a live Stripe key, or falls back to a live URL because a variable is missing.
- Feature branches conflict with `main` over URL lines or generated files.

## 2. Findings that shape the design

1. **`.env.local` is not usable.** `npm run env:pull` pulls Vercel *preview*; Vercel returns placeholder
   strings for *sensitive* variables, so 19 of 21 app keys are placeholders. Only `API_KEY` (Airtable) and
   `OPENROUTER_API_KEY` are real. Real values must be entered by hand.
2. **The pull sets `VERCEL=1`, `VERCEL_ENV=preview`, `VERCEL_URL`.** With `VERCEL` set,
   `lib/puppeteer/launchPuppeteer.ts:30` launches Linux-only `@sparticuz/chromium` on macOS. `VERCEL` also
   changes scan timings (`app/api/scan/route.ts`, `lib/scanner/scrollLoader.ts:8,10`) and one rule
   (`scan/route.ts:7925`).
3. **Next loads `.env.local`, `.env.development(.local)`, `.env` under `next dev`.** `@next/env` only fills
   keys that are `undefined`, so a key set to `""` in the parent environment wins over the files (verified).
4. **About 60 places hardcode or derive a live URL** (Appendix A). `/scan/run` without `?url&email`
   redirects to `https://cxo.studio/start`; `lib/base.ts` sends browser API calls to audit on unknown
   hosts; email links, images and unsubscribe URLs are hardcoded; four origin allowlists differ.
5. **All email goes through `lib/email/send.ts` `sendEmail()`** (13 call sites, no other Resend path).
6. **"Sent" records are written before sending** (`markEmailed` → `scan_jobs.emailed_at`, `scan_followups`
   insert, `call_bookings.reminded_*`). `/api/followups/run` (follow-ups, call reminders, stuck-report
   sweep) works on *all* rows.
7. **Production reads rows staging creates**: follow-ups, the stuck-report sweep (finalises and emails),
   the buyer check `scan_id LIKE 'report_cs_%'` (`lib/followups/run.ts:96`, a test order marks a real
   person as a buyer), booking lead lookup (`lib/calls/bookings.ts:81`), domain and background limits.
8. **Every `scan_jobs` insert goes through `createJob`** (`lib/scanJobs/store.ts:60-62`, an upsert that
   replaces `answers`); callers `scan/job/route.ts:20`, `background.ts:34`, `fullReport/run.ts:40,60`,
   `prospects.ts:15`. `mergeAnswers` merges.
9. **Stripe webhook**: the comment at `app/api/stripe/webhook/route.ts:11-13` says a sandbox endpoint also
   points at audit, but production holds one secret. Production's Stripe mode is unconfirmed, so a staging
   test checkout may reach production.
10. **Internal and unsubscribe keys are HMACs of the shared service-role key**, so production accepts
    staging's internal calls, and a staging unsubscribe click opts the address out in production.
11. **Portal `public/portal/index.html` calls `/api/*` without `/scan`**; it only works via the
    `portal.cxo.studio` host rewrite in `vercel.json`, so it 404s locally.

## 3. Approaches considered

1. **Env-driven settings module (chosen).** Works for server code (emails, Stripe, self-calls) and the
   browser; staging and `main` stay the same code; production unchanged when unset.
2. **Detect from the browser host.** Rejected: server code has no browser host.
3. **Hardcode staging URLs on the `staging` branch.** Rejected: permanent merge conflicts, risk of
   shipping staging URLs.

## 4. Rollout: two parts

- **Part A — production safety guards** (§7.3, §8.2, plus `||` fixes in §4.5). These change production
  code paths and only protect anything once deployed. They go to `main` in their own PR and must be live
  **before** staging is used for scans with real emails or paid tests. Until Part A is live,
  `dev-staging.mjs` prints a warning and the start page shows a banner: "Production guards not confirmed:
  use +test emails only". The warning goes away when `STAGING_PROD_GUARDS=live` is set in `.env.staging`
  (the owner sets it after deploying Part A).
- **Part B — staging itself** (everything else). Can merge to `main` too: it is inert in production.

Nothing is pushed or deployed by the builder; merging and deploying are the owner's call.

## 5. Configuration

### 5.1 Variables

Origins only: scheme + host + optional port, no trailing slash, no `/scan`.

| Variable | Meaning | Production (unset) | Staging |
|---|---|---|---|
| `APP_ENV` | `production` or `staging` | `production` | `staging` (required) |
| `APP_PUBLIC_URL` | Where people open `/scan/*` pages (results/report links in emails, unsubscribe, logo/home) | `https://cxo.studio` | `http://localhost:3000` (required) |
| `SCANNER_URL` | Direct origin of this app (browser API calls that skip the proxy, server self-calls, email images) | `https://audit.cxo.studio` | `http://localhost:3000` (required; port must equal `PORT`) |
| `WEBSITE_URL` | Website info pages: `/call`, `/privacy`, `/checklist` | `https://cxo.studio` | `https://cxo.studio` (allowed live, owner decision) |
| `PORTAL_URL` | Portal base for portal-generated links | `https://portal.cxo.studio` | `http://localhost:3000/scan/portal` |
| `PORT` | Dev port | — | `3000` |
| `STAGING_PROD_GUARDS` | `live` once Part A is deployed | — | unset until then |

**The start page** is not a variable: production uses `${WEBSITE_URL}/start` and `/fr/start` (unchanged);
staging uses `${APP_PUBLIC_URL}/scan/start?locale=…`.

**Browser access.** `next.config.js` copies `APP_ENV`, `APP_PUBLIC_URL`, `SCANNER_URL`, `WEBSITE_URL` into
the client bundle via its `env` key as `NEXT_PUBLIC_*` (inlined at build/dev start; restart after a
change). Next 14.2 only inlines truthy values, so unset stays unset.

### 5.2 `lib/site.ts` (new; server, client and edge safe; no Node-only imports; never throws)

- `APP_ENV`, `isStaging`, the four origins with production defaults.
- `appUrl(path)` (`APP_PUBLIC_URL` + `/scan` + path), `scannerUrl(path)`, `websiteUrl(path)`,
  `startUrl(locale)` (replaces the whole `START_URL.replace(…)` expression at `app/run/page.tsx:1034`),
  `privacyUrl(locale)`, `callBase(locale)`, `emailAssetUrl(file)` (`SCANNER_URL/scan/<file>`).
- `isOwnOrigin(origin, purpose)`, with `purpose` one of `'cors' | 'email-link'`. Production lists stay
  exactly as today per purpose: `cors` = `middleware.ts:6` list (also used by `app/api/leads/route.ts`,
  which today has the same entries); `email-link` = `finish.ts` `SITES` (no localhost, https only).
  Staging adds the configured `APP_PUBLIC_URL` and `SCANNER_URL` origins and `http://localhost:*` /
  `http://127.0.0.1:*`, and never accepts live hosts.
- `lib/stripe.ts` `safeOrigin` is **not** changed: its fallback is `req.nextUrl.origin`, already local.

### 5.3 Validation (fail loud where it is safe to fail)

- **`scripts/dev-staging.mjs`** (before starting): `APP_ENV=staging`; `APP_PUBLIC_URL`, `SCANNER_URL`,
  `LAB_KEY`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `API_KEY`, `OPENROUTER_API_KEY` present;
  `APP_PUBLIC_URL`/`SCANNER_URL`/`PORTAL_URL` not on `cxo.studio`, `*.cxo.studio`, `*.vercel.app`;
  `SCANNER_URL` port equals `PORT`; `STRIPE_SECRET_KEY` empty or starting `sk_test_`/`rk_test_`; no value
  is a Vercel placeholder (`[SENSITIVE`, or starts with `[`). Runs on the final merged environment
  (shell exports included).
- **`next.config.js`** at production build (`phase === PHASE_PRODUCTION_BUILD`): fail if
  `VERCEL_ENV === 'production'` and `APP_ENV` is set to anything but `production`; fail if `APP_ENV` is not
  `staging` and any of the URL variables uses `http:` or `localhost`/`127.*`. Preview builds are unaffected
  unless they set these variables.
- **`lib/site.ts`** never throws; on a malformed value it logs once and uses the default (production) or
  `http://localhost:${PORT}` (staging).

### 5.4 Env files and loading

- `.env.staging` (git-ignored) holds staging values; committed template `.env.staging.example` lists every
  variable with comments **on their own lines**, staging values filled in, secrets left out (not as empty
  `KEY=` lines — see §5.5).
- `npm run dev:staging` → `node scripts/dev-staging.mjs`, which:
  1. reads `.env.staging` with the same parser as `env-check.mjs`, improved to strip quotes and ignore
     full-line comments (fails if the file is missing);
  2. sets `VERCEL`, `VERCEL_ENV`, `VERCEL_URL`, `VERCEL_BRANCH_URL`, `VERCEL_TARGET_ENV`,
     `NEXT_PUBLIC_VERCEL_ENV`, `NEXT_PUBLIC_VERCEL_BRANCH_URL` to `""`;
  3. sets to `""` every key found in `.env.local`, `.env.development.local`, `.env.development`, `.env` that
     is absent from `.env.staging`, and prints those names;
  4. forces `RESEND_API_KEY=""` (second layer behind §7.1);
  5. sets `NEXT_DIST_DIR=.next-staging`;
  6. validates (§5.3), then spawns `next dev -H 127.0.0.1 -p $PORT` (not reachable from the LAN).
  No new dependency.
- `next.config.js`: `distDir: process.env.NEXT_DIST_DIR || '.next'`.
- `tsconfig.json`: add `.next-staging/types/**/*.ts` to `include` up front (Next would otherwise add it on
  first run and dirty a tracked file).
- `.gitignore`: keep `.env*`; add `!.env.example`, `!.env.staging.example`, `.next-staging/`,
  `.staging-mail/`.
- `npm run env:check -- .env.staging`: optional file argument, reports placeholders, staging checks.
- `env:pull`: comment that sensitive values arrive as placeholders.

### 5.5 Empty-string safety (Part A)

Blanked keys are `""`. Code using `??` treats `""` as set: `process.env.API_URL ?? …` in
`app/api/lab/{rewrite:43,promote:22,example:18,drafts:13,sync:15,export:18}`,
`app/api/checkpoint-image/route.ts:13,26`, `lib/conversionCheckpoints/getCheckpointRules.ts:400`;
`OPENROUTER_API_KEY ?? GEMINI_API_KEY` and `OPENROUTER_REFERER ??` in
`app/api/analyze_image/route.tsx:12-15`. Change these to `||`. Same result in production (values are set
or undefined there).

## 6. Local start page and website links

- New `app/start/page.tsx` → `/scan/start`. In production it calls `notFound()`.
  Fields (as read by `app/run/page.tsx:1027-1053`): store URL and email (required), challenge (default
  `Both`), revenue, AOV, conversion rate, locale (en/fr; also from `?locale=`). Submit navigates to
  `/scan/run?url=…&email=…&challenge=…&revenue=…&aov=…&cr=…&locale=…`. Shows the Part A banner (§4) and a
  line explaining that non-test emails are fine (writes are skipped, §7.4).
- It does not reproduce the website onboarding flow (`/api/precheck`, `/api/scan/start`, `/api/leads`).
- `app/run/page.tsx:1034` → `window.location.replace(startUrl(locale))`; `:1448` "Change my answers" →
  `startUrl`. `next.config.js` `/` → `/scan/run` redirect stays.
- Logo/home links (`app/order/page.tsx:81`, `app/results/page.tsx:334,416`, `app/report/page.tsx:92,181`,
  `app/run/page.tsx:1429`): production `WEBSITE_URL` (unchanged), staging `/scan/start`.
- "Run a free scan" links (`app/results/page.tsx:133,342`) → `startUrl`.
- `/call` (`lib/call.ts:9`), `/privacy` (`lib/scanJobs/finish.ts:60`), `/checklist` → `websiteUrl()`,
  live on both (owner decision). Remove unused `CHECKLIST_URL` (`results/page.tsx:23`) and `CAL_URL`
  (`lib/call.ts:4`).

## 7. Shared database safety

### 7.1 Email (Part B)

`sendEmail()`: when `APP_ENV=staging` **or** `NODE_ENV==='development'` (unless `EMAIL_SEND_IN_DEV=1`), it
does not call Resend. It prints `to, from, replyTo, subject, headers` and a text excerpt, writes the HTML to
`.staging-mail/<timestamp>-<sanitised to>-<sanitised subject>.html` (only `[a-z0-9-]`, max 80 chars), and
returns `{ sent: true, id: 'staging-log' }` (like the existing blocked-recipient path, so callers don't
fire "not sent" team alerts, `fullReport/run.ts:233-235`). File-writing errors are caught and logged;
`sendEmail` never throws because of logging. `NODE_ENV` is never `development` on Vercel, so production is
unaffected; plain `npm run dev` with real keys can no longer email people by accident.

### 7.2 Staging must not act on production rows (Part B)

A helper `isStagingRow(row)` = `answers.env === 'staging'` or `origin` starts with `http://localhost` /
`http://127.` (the origin check also covers rows created before stamping existed). On staging:

- `/api/followups/run`: only `?dry=1` is allowed; otherwise 403 "disabled on staging".
- Routes that write to a specific job refuse (409) a row that is not a staging row:
  `api/scan/job/[id]/done`, `api/scan/job/[id]/leave`, `api/scan/start/[id]`, `api/report/[id]/rescan`,
  `api/report/upload`, `api/report/page`, `api/report/locate`, `api/report/order` (session must carry
  `metadata.env=staging`, §8).
- `api/unsubscribe` on staging shows the page but writes nothing (prints "staging: not recorded").
- `/api/checkpoints/refresh` stays allowed (reads Airtable). Locally it rewrites
  `lib/conversionCheckpoints/checkpoints.snapshot.json` (existing non-Vercel behaviour); README warns not to
  commit that change.
- Lab writes (labels, delete) on shared lab data stay allowed (owner accepted shared lab).

### 7.3 Production must not act on staging rows (Part A)

- `createJob` (`store.ts:60-62`): on staging, stamp `answers.env = 'staging'`; on every instance, **keep**
  an existing `answers.env` (read-merge before upsert, or a conditional), so a production upsert of the same
  `scan_id` can't drop the stamp.
- Skip staging rows (`isStagingRow`, selecting `answers` and `origin` where the query doesn't today) in:
  - `lib/followups/run.ts` `runFollowups()` selection, and the buyer query at `:96`;
  - `lib/fullReport/run.ts` `sweepStuckReports()` (`:294-322`): per row in the child loop and for parents;
  - `lib/calls/bookings.ts:81` `leadOf()`;
  - `lib/usage/domainLimit.ts:40` and `lib/scanJobs/store.ts:166` `countRecentBackground`;
  - `/scan/admin/leads` and `/scan/admin/prospects` lists: shown with a "staging" tag, not hidden.

### 7.4 Limits, offer clock, admin leads (Part B, owner decision)

On staging, skip: `registerScan` (`lib/usage/scanLimit.ts:115`, called from `scan/route.ts:1257,9034` and
`background.ts:185`), `saveLeadScan` (`scan/route.ts:1259`), and reading limits (staging scans are never
blocked by limits). Non-test emails are therefore allowed and never start a real offer clock or appear as
leads.

### 7.5 Lab scoreboard (Part B, owner decision)

`saveTestScan` (`lib/lab/store.ts:120`) stores `env: 'staging'` in the scan JSON on staging. The lab lists
show a "staging" badge. `lib/lab/scoreboard.ts`, `/api/lab/sync` and `/api/lab/export` exclude
`env === 'staging'` scans (this exclusion is in shared code, so it is part of Part A and must deploy for
production's daily sync to ignore staging scans). `app/api/lab/env/route.ts:9` reports `APP_ENV`.

### 7.6 Shared on purpose

`test-scans` storage (lab visibility), Airtable writes from the lab, ClickUp tasks, OpenRouter / PageSpeed /
Browserbase spend.

## 8. Stripe

### 8.1 Staging (Part B)

- Test key only (§5.3). `NEXT_PUBLIC_PAID_REPORT=on` in `.env.staging` to show the paid button.
- `app/api/checkout/route.ts`: on staging, add `metadata.env = 'staging'` to the session.
- Webhook: `stripe listen --forward-to localhost:3000/scan/api/stripe/webhook`; its `whsec_…` goes in
  `STRIPE_WEBHOOK_SECRET`. On staging the webhook ignores (200, logged) sessions without
  `metadata.env=staging` (`stripe listen` forwards all sandbox events, including other people's).
- Without the CLI, the thank-you page starts the report via `POST /api/report/order` (existing).
- Test orders are stored with `scan_id = report_cs_test_…` and stamped.

### 8.2 Production guard (Part A, owner decision: "guard it")

- Production webhook (`stripe/webhook/route.ts`) and `/api/report/order` ignore (200, logged) sessions with
  `metadata.env === 'staging'`, before `startPaidReport`.
- `lib/followups/run.ts:96` buyer check excludes staging rows (§7.3).
- Owner follow-up (outside code): confirm production's Stripe mode, and whether a sandbox webhook endpoint
  points at audit; disable it if it is not needed.

## 9. Client portal (Part B)

- `public/portal/index.html`: compute `API = location.pathname.startsWith('/scan/') ? '/scan/api' : '/api'`
  and use it in the five fetches (`:729, 767, 872, 909-913`). Works on both hosts (`/scan/*` on the portal
  host is rewritten to itself by `vercel.json`). Copy the logo into `public/portal/` and reference it
  relatively; same in `lib/portal/clients.js:4`.
- `pages/api/shopify-install.js`: on staging, respond "Shopify install is not available on staging".

## 10. Remaining code changes (checklist)

**Settings/loading:** `lib/site.ts`, `scripts/dev-staging.mjs`, `.env.staging.example`, `next.config.js`
(`distDir`, `env`, build guard), `tsconfig.json`, `package.json` (`dev:staging`, `check:urls`),
`scripts/env-check.mjs`, `.gitignore`, `.env.example` (new variables; fix `SCAN_SELF_URL` example: code
appends `/scan/api`, so the example must be an origin).

**Client:** `lib/base.ts` (`SCANNER_ORIGIN` ← `NEXT_PUBLIC_SCANNER_URL`, keep the preview-branch logic;
`isScannerHost` also accepts the configured scanner host; `START_URL` → `startUrl`); pages in §6;
`app/admin/rules/page.tsx:46,62` use `api()`.

**Server:**
- `lib/scanJobs/runServer.ts:8-13` `selfOrigin()`: `SCAN_SELF_URL` → preview branch URL → production
  `https://audit.cxo.studio` → staging `SCANNER_URL` → otherwise `http://localhost:${PORT||3000}`
  (plain dev unchanged).
- Email links/images: `lib/scanJobs/finish.ts` (`SITES`/`siteOrigin` → `isOwnOrigin(…,'email-link')` with
  fallback `APP_PUBLIC_URL`; results link; images `emailAssetUrl`; privacy `privacyUrl`),
  `lib/followups/run.ts` (unsubscribe → `appUrl('/api/unsubscribe')`, results link, images),
  `lib/calls/bookings.ts:89-90,157`, `lib/fullReport/run.ts:275`, `lib/fullReport/order.ts:25`,
  `lib/prospects.ts:15,35`, `app/api/report/test/route.ts:20,22`, `app/api/report/feedback/route.ts:35`,
  `app/api/unsubscribe/route.ts:23`.
- CORS: `middleware.ts:6`, `app/api/leads/route.ts:14-22` → `isOwnOrigin(…,'cors')`.
- Not changed (reviewed): `lib/stripe.ts` `safeOrigin`, `app/api/bypass/route.ts` cookie (Chrome/Firefox
  accept `Secure` on localhost; Safari users use the lab key instead), `analyze_image` referer (blank
  `VERCEL_URL` on staging already falls back to a neutral value).

**Docs:** README "Run staging locally" (env file, Stripe CLI, Part A banner, snapshot-file warning);
replace stale `OPENAI_API_KEY` / `.env.local.example` text (README:20-23).

## 11. How we know it works

There is no test suite. Add a minimal one: `node --test` (built in, no dependency) for pure logic.

**Automated (`npm test`)**
- `lib/site.ts`: defaults, staging values, `startUrl` en/fr, `isOwnOrigin` per purpose; production
  `email-link` rejects `http:`/localhost; staging rejects live hosts.
- `isStagingRow`; `createJob` keeps an existing `answers.env` (pure merge function).
- `sendEmail` on staging: no network call, file written with a sanitised name (subject "3/40 checks"),
  returns `sent:true`.
- `dev-staging.mjs` validation function: missing URL, live URL, live Stripe key, placeholder, port mismatch.
- `scripts/check-urls.mjs` (`npm run check:urls`): fails on a live-app URL literal outside `lib/site.ts`.
  Allowed: `vercel.json` host values, test-email and cookie-domain regexes (`pageType.ts:61`,
  `usage/bypass.ts:16`, `admin/leads/route.ts:131`, `api/bypass/route.ts:19`), plain addresses
  (`info@cxo.studio`, sender default), email footer copy, comments, `knowledge/`, `.github/`,
  `scripts/eval/runs/`, `docs/`.
- `next build` with no new variables: succeeds; `.next/static` contains no `localhost`.
- `next build` with `VERCEL_ENV=production APP_ENV=staging`: fails.

**Manual on staging (browser, network tab open)**
1. Incomplete `.env.staging` → clear error naming the missing/placeholder keys.
2. `localhost:3000/` → `/scan/run` → `/scan/start`; no request to any cxo.studio host.
3. Free scan of a real store with a `+test` email completes with local Chrome; results page loads.
4. Results email printed and saved in `.staging-mail/`; its links point to `localhost:3000`.
5. Lab opens with `?key=LAB_KEY`; the new scan shows the "staging" badge; scoreboard unchanged.
6. Paid report with test card `4242…` completes; with `stripe listen`, the webhook is verified and
   non-staging events are ignored.
7. `/scan/api/followups/run` with `Authorization: Bearer $CRON_SECRET` → 403; with `?dry=1` → list.
8. Portal at `/scan/portal` loads data for a client key.
9. Scan row in Supabase has `answers.env = 'staging'`; no `scan_limit` / `lead_scans` row for it.

**Production regression** (owner, after Part A/B deploy): email links, Stripe checkout and webhook, CORS
from cxo.studio, portal on portal.cxo.studio, follow-up cron `?dry=1`, lab scoreboard numbers.

## 12. Left to the builder

File names of helpers, log format, start page styling (reuse `cxo-btn`), whether stamping preservation in
`createJob` is a read-merge or a SQL `coalesce`, test file layout.

## 13. Found, not in scope (pre-existing)

- `x-vercel-cron: 1` is accepted as cron auth (`followups/run`, `checkpoints/refresh` GET): anyone can
  trigger the live follow-up run.
- No auth on `POST /api/checkpoints/refresh`, `/api/followups/test`, `/api/proxy?url=` (open proxy),
  `POST /api/rules` (writes files), `/api/checkout/session`, `/api/stripe/status`.
- Duplicate route `app/api/app/api/keep-alive/route.ts`.
- `PROXY_*` set in Vercel, read nowhere.
- One `STRIPE_WEBHOOK_SECRET` vs two Stripe endpoints (§8.2 owner follow-up).
- Local scans run with non-Vercel timings and without the Vercel-only colour rule (`scan/route.ts:7925`),
  so a local result can differ from production for the same store.

## Appendix A — URL inventory (as of ffea94b)

- **Website:** logo `app/order/page.tsx:81`, `app/results/page.tsx:334,416`, `app/report/page.tsx:92,181`,
  `app/run/page.tsx:1429`; start `lib/base.ts:28`, `app/run/page.tsx:1034,1448`,
  `app/results/page.tsx:133,342`; call `lib/call.ts:9`; checklist `app/results/page.tsx:23`; privacy
  `lib/scanJobs/finish.ts:60`; portal logo `lib/portal/clients.js:4`, `public/portal/index.html:301`.
- **App public (cxo.studio/scan):** `lib/scanJobs/finish.ts:13-14,52`, `lib/followups/run.ts:37,62`,
  `lib/calls/bookings.ts:89-90`, `lib/fullReport/run.ts:275`, `app/api/report/feedback/route.ts:35`,
  `app/api/report/test/route.ts:20,22`, `lib/prospects.ts:15,35`, `lib/fullReport/order.ts:25`.
- **Scanner (audit):** `lib/base.ts:14-19`, `lib/scanJobs/runServer.ts:8-13`, `lib/scanJobs/background.ts:20`,
  images `lib/scanJobs/finish.ts:58-59`, `lib/followups/run.ts:65-66`, `lib/calls/bookings.ts:157`,
  `app/api/unsubscribe/route.ts:23`; Stripe webhook registration (dashboard).
- **Portal:** `vercel.json:16-47`, `public/portal/index.html:729,767,872,909-913`,
  `pages/api/shopify-install.js:5,17`.
- **Allowlists:** `middleware.ts:6`, `app/api/leads/route.ts:14-22`, `lib/scanJobs/finish.ts:13`,
  `lib/stripe.ts:66-73` (unchanged).
- **Outside the app:** `.github/workflows/knowledge-snapshot.yml:23,28` (calls live; unaffected).
