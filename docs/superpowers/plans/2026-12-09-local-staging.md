# Local Staging Instance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `npm run dev:staging` runs the scanner and lab locally from `.env.staging`, against the live
Supabase DB, with emails logged, Stripe in test mode, no redirect/call into the live app, and production
unchanged when the new variables are unset.

**Architecture:** Two pure, import-free modules (`lib/site.ts` for URLs and environment, `lib/staging.ts`
for row/session/stamp rules) are the single source of truth; every hardcoded URL and every staging/
production guard calls them. A Node launcher (`scripts/dev-staging.mjs`) builds a clean environment and
starts `next dev`. Production-side guards (Part A) and staging features (Part B) are separate tasks.

**Tech Stack:** Next.js 14.2.5 (app router + pages/api, basePath `/scan`), TypeScript 5.5, Supabase JS,
Stripe 17, Node 23 built-in test runner (`node --test`, type stripping). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-09-local-staging-design.md` (read it; section numbers below
refer to it).

## Global Constraints

- No new npm dependencies.
- Production behaviour is unchanged when `APP_ENV`, `APP_PUBLIC_URL`, `SCANNER_URL`, `WEBSITE_URL`,
  `PORTAL_URL` are unset (G5). Production defaults: `APP_PUBLIC_URL=https://cxo.studio`,
  `SCANNER_URL=https://audit.cxo.studio`, `WEBSITE_URL=https://cxo.studio`,
  `PORTAL_URL=https://portal.cxo.studio`.
- `lib/site.ts` and `lib/staging.ts` have **no imports** (they are loaded by edge middleware, client
  pages, and `node --test`), use only type-strippable TypeScript (no `enum`, no `namespace`, no parameter
  properties), and **never throw**.
- Client code must reference `process.env.NEXT_PUBLIC_<NAME>` literally (Next inlines by literal).
- The stamp value is exactly `'staging'`, stored at `scan_jobs.answers.env`, Stripe
  `session.metadata.env`, and lab scan JSON `env`.
- Staging never calls Resend, never calls `audit.cxo.studio` / `cxo.studio/scan` / `portal.cxo.studio`.
  Only `${WEBSITE_URL}/call`, `/privacy`, `/checklist` may stay live (owner decision).
- Never print, log or commit secret values. Never commit `.env.staging` or `.env.local`.
- Do not push, merge or deploy. Commit on the `staging` branch only.
- Tests: `npm test` = `node --test 'tests/*.test.mjs'`; tests import `../lib/<x>.ts` with the extension.
- Type check: `npx tsc --noEmit` must pass after every task. `npm run lint` must not get new errors.

## Review Focus

1. Staging with a URL variable missing or pointing at a live host → must refuse to start, never fall back
   to a live URL (Task 2 tests `validateStagingEnv`).
2. A row created by production for a `scan_id` staging already created (Stripe webhook race) → the
   `answers.env` stamp survives (Task 1 `keepEnvStamp` test, Task 3 wiring).
3. Email subject with `/`, `:`, emoji, or a 300-char subject → file name is safe and `sendEmail` never
   throws (Task 4 test).
4. Rows created by older staging code without a stamp (origin `http://localhost:3000`) → still treated as
   staging everywhere (Task 1 `isStagingRow` test with no `answers.env`).
5. `http://localhost` as a job origin seen by **production** email-link code → rejected, falls back to
   `https://cxo.studio` (Task 1 `isOwnOrigin` production test).

---

### Task 1: Pure helpers `lib/site.ts` and `lib/staging.ts` + test runner

**Files:**
- Create: `lib/site.ts`, `lib/staging.ts`, `tests/site.test.mjs`, `tests/staging.test.mjs`
- Modify: `package.json` (add `"test": "node --test 'tests/*.test.mjs'"`), `tsconfig.json` (`"exclude": ["node_modules", "tests"]`)

**Interfaces (Produces):**

`lib/site.ts`:
```ts
export type AppEnv = 'production' | 'staging'
export type OriginPurpose = 'cors' | 'email-link'
export type EnvLike = Record<string, string | undefined>
export interface Site {
  appEnv: AppEnv; isStaging: boolean
  appPublicUrl: string; scannerUrl: string; websiteUrl: string; portalUrl: string
  appUrl(path: string): string          // appPublicUrl + '/scan' + path
  scannerPath(path: string): string     // scannerUrl + '/scan' + path
  websitePath(path: string): string     // websiteUrl + path
  startUrl(locale?: string): string
  homeUrl(): string
  privacyUrl(locale?: string): string
  callBase(locale?: string): string
  emailAssetUrl(file: string): string
  isOwnOrigin(origin: string, purpose: OriginPurpose): boolean
}
export function createSite(env: EnvLike): Site
export function readEnv(): EnvLike
export const site: Site
```
- `readEnv(): EnvLike` reads, for each of `APP_ENV, APP_PUBLIC_URL, SCANNER_URL, WEBSITE_URL, PORTAL_URL,
  PORT`, `process.env.NEXT_PUBLIC_<NAME> || process.env.<NAME>` with each `process.env.X` written
  literally (guard `typeof process !== 'undefined'`).
- `export const site: Site = createSite(readEnv())`.

Behaviour (pinned by tests):
- Env keys read: `APP_ENV`, `APP_PUBLIC_URL`, `SCANNER_URL`, `WEBSITE_URL`, `PORTAL_URL`, `PORT`.
- `appEnv` is `'staging'` only when `APP_ENV === 'staging'`, else `'production'`.
- Defaults — production: see Global Constraints. Staging: `appPublicUrl` and `scannerUrl` default to
  `http://localhost:${PORT||3000}`, `websiteUrl` to `https://cxo.studio`, `portalUrl` to
  `${appPublicUrl}/scan/portal`.
- Values are trimmed and trailing `/` removed; a value that `new URL()` rejects → default + one
  `console.warn`.
- `startUrl(locale)`: production `${websiteUrl}/start` or `${websiteUrl}/fr/start` when locale `fr`;
  staging `${appPublicUrl}/scan/start` plus `?locale=fr` when fr.
- `homeUrl()`: production `websiteUrl`; staging `${appPublicUrl}/scan/start`.
- `privacyUrl(locale)`: `${websiteUrl}/privacy` or `/fr/privacy`. `callBase(locale)`: `${websiteUrl}/call`
  or `/fr/call`.
- `emailAssetUrl(file)`: `${scannerUrl}/scan/${file}` (file without leading slash).
- `isOwnOrigin(o, 'cors')` production: exactly `middleware.ts:6` regexes
  (`^https://(www\.)?cxo\.studio$`, `^https://cxo-studio-[a-z0-9-]+\.vercel\.app$`, `^http://localhost:\d+$`).
- `isOwnOrigin(o, 'email-link')` production: exactly `lib/scanJobs/finish.ts:13` `SITES`.
- Staging, both purposes: `appPublicUrl` origin, `scannerUrl` origin, `^http://localhost:\d+$`,
  `^http://127\.0\.0\.1:\d+$`; anything on `cxo.studio`/`*.cxo.studio`/`*.vercel.app` → `false`.

`lib/staging.ts`:
```ts
export const STAGING = 'staging'
export function isStagingRow(row: { answers?: unknown; origin?: string | null } | null | undefined): boolean
export function keepEnvStamp<T extends Record<string, unknown> | null | undefined>(existing: Record<string, unknown> | null | undefined, next: T, stampNow: boolean): T
export function isStagingSession(metadata: Record<string, string> | null | undefined): boolean
export function safeMailName(to: string, subject: string, now: Date): string
```
- `isStagingRow`: `answers.env === 'staging'` OR origin starts with `http://localhost` or `http://127.`.
- `keepEnvStamp`: returns `next` with `env: 'staging'` when `stampNow` or `existing?.env === 'staging'`;
  otherwise `next` unchanged (null stays null unless a stamp is needed → `{ env: 'staging' }`).
- `isStagingSession`: `metadata?.env === 'staging'`.
- `safeMailName`: `${YYYYMMDD-HHmmss}-${slug(to)}-${slug(subject)}.html`, slug = lowercase,
  non-`[a-z0-9]` runs → `-`, trimmed of `-`; whole name ≤ 120 chars.

- [ ] **Step 1: Write failing tests** `tests/site.test.mjs` and `tests/staging.test.mjs` with `node:test` +
  `node:assert/strict`, covering every bullet above. Must include:
  - `createSite({}).appPublicUrl === 'https://cxo.studio'`, `.scannerUrl === 'https://audit.cxo.studio'`
  - `createSite({APP_ENV:'staging', PORT:'3005'}).scannerUrl === 'http://localhost:3005'`
  - trailing slash trimmed: `createSite({APP_ENV:'staging', APP_PUBLIC_URL:'http://localhost:3000/'}).appUrl('/results?id=1') === 'http://localhost:3000/scan/results?id=1'`
  - `createSite({}).startUrl('fr') === 'https://cxo.studio/fr/start'`; staging → `'http://localhost:3000/scan/start?locale=fr'`
  - `createSite({}).isOwnOrigin('http://localhost:3000','email-link') === false` (Review Focus 5)
  - `createSite({}).isOwnOrigin('http://localhost:3000','cors') === true`
  - `createSite({APP_ENV:'staging'}).isOwnOrigin('https://cxo.studio','cors') === false`
  - `createSite({APP_PUBLIC_URL:'not a url'}).appPublicUrl === 'https://cxo.studio'`
  - `isStagingRow({ origin: 'http://localhost:3000', answers: {} }) === true` (Review Focus 4)
  - `isStagingRow({ origin: 'https://cxo.studio', answers: { env: 'staging' } }) === true`
  - `isStagingRow({ origin: 'https://cxo.studio', answers: null }) === false`; `isStagingRow(null) === false`
  - `keepEnvStamp({ env: 'staging' }, { ip: '1' }, false)` deep-equals `{ ip: '1', env: 'staging' }` (Review Focus 2)
  - `keepEnvStamp(null, null, false) === null`
  - `safeMailName('a@b.com', 'Your scan: 3/40 checks 🎉', new Date('2026-12-09T10:11:12Z'))` matches `/^20261209-101112-a-b-com-your-scan-3-40-checks\.html$/` (Review Focus 3); a 300-char subject gives length ≤ 120.
- [ ] **Step 2:** `npm test` → FAIL (modules missing).
- [ ] **Step 3:** Implement both modules per the interfaces.
- [ ] **Step 4:** `npm test` → all pass; `npx tsc --noEmit` → no errors.
- [ ] **Step 5:** Commit `"staging: site and staging helpers with tests"`.

---

### Task 2: Launcher, env files, Next config

**Files:**
- Create: `scripts/staging-env.mjs` (pure: `parseEnvFile(text): Record<string,string>`,
  `validateStagingEnv(env: Record<string,string|undefined>): string[]` returning error messages),
  `scripts/dev-staging.mjs`, `.env.staging.example`, `tests/staging-env.test.mjs`
- Modify: `next.config.js`, `tsconfig.json` (`include` add `".next-staging/types/**/*.ts"`), `.gitignore`
  (keep `.env*`; add `!.env.example`, `!.env.staging.example`, `.next-staging/`, `.staging-mail/`),
  `package.json` (`"dev:staging": "node scripts/dev-staging.mjs"`), `scripts/env-check.mjs` (optional file
  argument `process.argv[2] || '.env.local'`; report placeholder values by name; reuse `parseEnvFile`)

**Interfaces:** Consumes nothing from Task 1 (plain .mjs). Produces `npm run dev:staging`.

- `parseEnvFile`: ignores blank lines and lines starting with `#`; splits on first `=`; trims; strips one
  pair of surrounding `"` or `'`.
- `validateStagingEnv` errors (one string each, naming the key, never the value):
  - `APP_ENV` must be `staging`
  - required non-empty: `APP_PUBLIC_URL`, `SCANNER_URL`, `LAB_KEY`, `SUPABASE_URL`,
    `SUPABASE_SERVICE_ROLE_KEY`, `API_KEY`, `OPENROUTER_API_KEY`
  - `APP_PUBLIC_URL`, `SCANNER_URL`, `PORTAL_URL` (if set) must not have host `cxo.studio`, `*.cxo.studio`,
    `*.vercel.app`
  - `SCANNER_URL` port must equal `PORT || '3000'`
  - `STRIPE_SECRET_KEY`, if non-empty, must start with `sk_test_` or `rk_test_`
  - any value starting with `[` or containing `SENSITIVE` → "placeholder value"
- `dev-staging.mjs` steps exactly as spec §5.4 (1–6): read `.env.staging` (exit 1 with message if
  missing); blank the `VERCEL*`/`NEXT_PUBLIC_VERCEL_*` keys listed there; blank every key in `.env.local`,
  `.env.development.local`, `.env.development`, `.env` that `.env.staging` lacks (print names); force
  `RESEND_API_KEY=''`; `NEXT_DIST_DIR='.next-staging'`; merge `{...process.env, ...fileValues, ...forced}`;
  run `validateStagingEnv` on the merged env (exit 1 listing errors); print a yellow warning unless
  `STAGING_PROD_GUARDS === 'live'` (spec §4); spawn `node_modules/.bin/next dev -H 127.0.0.1 -p $PORT`
  with `stdio: 'inherit'`, forward exit code and SIGINT.
- `.env.staging.example`: every key from `.env.example` that staging needs, comments on their own lines,
  staging values filled (`APP_ENV=staging`, `APP_PUBLIC_URL=http://localhost:3000`,
  `SCANNER_URL=http://localhost:3000`, `WEBSITE_URL=https://cxo.studio`, `PORT=3000`,
  `NEXT_PUBLIC_PAID_REPORT=on`); secret keys present only as commented lines (`# SUPABASE_URL=`), never as
  empty `KEY=` lines (spec §5.5).
- `next.config.js`: wrap export as `(phase) => config`; `distDir: process.env.NEXT_DIST_DIR || '.next'`;
  `env: { NEXT_PUBLIC_APP_ENV, NEXT_PUBLIC_APP_PUBLIC_URL, NEXT_PUBLIC_SCANNER_URL, NEXT_PUBLIC_WEBSITE_URL }`
  from the plain variables (omit a key when its source is unset); at `PHASE_PRODUCTION_BUILD` throw if
  `VERCEL_ENV==='production' && APP_ENV && APP_ENV!=='production'`, or if `APP_ENV!=='staging'` and any of
  the four URL vars is `http:` or host `localhost`/`127.*`.

- [ ] **Step 1:** Failing tests in `tests/staging-env.test.mjs`: parse quotes/comments; each validation
  rule produces an error naming the key (Review Focus 1: `SCANNER_URL=https://audit.cxo.studio` → error;
  missing `APP_PUBLIC_URL` → error; `STRIPE_SECRET_KEY=sk_live_x` → error; `SCANNER_URL=http://localhost:3001`
  with `PORT=3000` → error); a complete valid env → `[]`. Error strings must not contain the value.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement the files above.
- [ ] **Step 4:** `npm test` → pass. `npx tsc --noEmit` → pass. Then:
  - `mv .env.staging .env.staging.bak 2>/dev/null; npm run dev:staging` → exits 1 with "missing .env.staging".
  - `cp .env.staging.example .env.staging && npm run dev:staging` → exits 1 listing the missing required keys (by name). Then `rm .env.staging` (restore `.bak` if one existed).
  - `VERCEL_ENV=production APP_ENV=staging npx next build` → fails with the guard message (stop it once the message appears).
- [ ] **Step 5:** `git status` shows no change to `tsconfig.json` beyond the intended one. Commit
  `"staging: dev:staging launcher, env template, next config guard"`.

---

### Task 3: Part A — production guards (shared DB, Stripe, lab scores, `||`)

**Files:**
- Modify: `lib/scanJobs/store.ts` (`createJob`, `countRecentBackground`), `lib/followups/run.ts`
  (job filter + buyer query), `lib/fullReport/run.ts` (`sweepStuckReports`), `lib/calls/bookings.ts`
  (`leadOf` ~:81), `lib/usage/domainLimit.ts` (~:40), `app/api/stripe/webhook/route.ts`,
  `app/api/report/order/route.ts` (or `lib/fullReport/order.ts` `startPaidReport` entry),
  `lib/lab/scoreboard.ts`, `app/api/lab/sync/route.ts`, `app/api/lab/export/route.ts`,
  the `??`→`||` sites in spec §5.5
- Test: `tests/staging.test.mjs` (extend only if a new pure helper is added)

**Interfaces:** Consumes `isStagingRow`, `keepEnvStamp`, `isStagingSession`, `STAGING` (Task 1), `site.isStaging`.

- `createJob`: before the upsert, read the existing row's `answers` by `scan_id` (one select), then
  `answers = keepEnvStamp(existing?.answers, input.answers, site.isStaging)`.
- Every listed query selects `answers` and `origin` if it doesn't already, and drops rows where
  `isStagingRow(row)` (filter in JS after the query; for count queries in `countRecentBackground` switch to
  selecting `answers,origin` and counting in JS, keep the same `limit`-free semantics with a
  `.limit(1000)`).
- `sweepStuckReports`: skip staging rows in the child loop **and** skip parents whose parent row is
  staging, but only when **not** `site.isStaging` (production skips staging rows; staging never runs the
  sweep anyway — Task 5).
- Buyer query (`run.ts:96`): select `email,answers,origin` and exclude staging rows before building the set.
- Webhook and `/report/order`: when **not** `site.isStaging` and `isStagingSession(session.metadata)`,
  return 200 `{ ignored: 'staging' }` and `console.log` it, before `startPaidReport`.
- Lab scoreboard/sync/export: exclude scans whose JSON has `env === 'staging'`.
- `??`→`||` at every site listed in spec §5.5 (grep `process.env.API_URL ??`, `OPENROUTER_API_KEY ??`,
  `OPENROUTER_REFERER ??` to confirm none missed).

- [ ] **Step 1:** If you extract any new pure filter, put it in `lib/staging.ts` and add its test first
  (`npm test` → FAIL). Otherwise skip to Step 2.
- [ ] **Step 2:** Implement. Keep every production code path identical when no row is staging.
- [ ] **Step 3:** `npm test`, `npx tsc --noEmit` pass. `grep -rn "process.env.API_URL ??\|OPENROUTER_API_KEY ??\|OPENROUTER_REFERER ??" app lib` → no output.
- [ ] **Step 4:** Commit `"Part A: production ignores staging rows, staging Stripe sessions and staging lab scans"`.

---

### Task 4: Email logging on staging

**Files:** Modify `lib/email/send.ts`; Create `tests/send.test.mjs`.

**Interfaces:**
- Produces in `lib/staging.ts`: `stagingMailPath(dir: string, to: string, subject: string, now: Date): string`
  (= `dir + '/' + safeMailName(to, subject, now)`).
- `send.ts` imports it as `'@/lib/staging'` (Next resolves the alias; `send.ts` itself is not unit-tested
  because `node --test` can't resolve `@/`; its behaviour is checked in Task 9, manual check 4).

- `sendEmail`: after the blocked-recipient check, if `process.env.APP_ENV === 'staging'` or
  (`process.env.NODE_ENV === 'development'` and `process.env.EMAIL_SEND_IN_DEV !== '1'`): `console.log`
  a block with `to, from, replyTo, subject, headers` and the first 500 chars of `text`; write `html` to
  `stagingMailPath('.staging-mail', …)` with `fs.promises.mkdir(…, {recursive:true})` + `writeFile`, all
  inside `try/catch` that only logs; return `{ sent: true, id: 'staging-log' }`. Never call `fetch`.
- Update the file header comment to describe this.

- [ ] **Step 1:** Add failing test for `stagingMailPath` (dir joined, name from `safeMailName`).
- [ ] **Step 2:** `npm test` → FAIL. **Step 3:** implement. **Step 4:** `npm test`, `npx tsc --noEmit` pass.
- [ ] **Step 5:** Commit `"staging: log emails instead of sending"`.

---

### Task 5: Part B — staging guards on writes, limits, Stripe metadata, lab badge

**Files:**
- Modify: `app/api/followups/run/route.ts`; `app/api/scan/job/[id]/done/route.ts`,
  `app/api/scan/job/[id]/leave/route.ts`, `app/api/scan/start/[id]/route.ts`,
  `app/api/report/[id]/rescan/route.ts`, `app/api/report/upload/route.ts`, `app/api/report/page/route.ts`,
  `app/api/report/locate/route.ts`, `app/api/report/order/route.ts`; `app/api/unsubscribe/route.ts`;
  `app/api/scan/route.ts` (~:1094 limit check, :1257/:9034 `registerScan`, :1259 `saveLeadScan`);
  `lib/scanJobs/background.ts` (~:185 `registerScan`); `app/api/scan/start/[id]/route.ts` (~:41 limit);
  `app/api/scan/limit/route.ts`; `lib/lab/store.ts` (`saveTestScan` adds `env: 'staging'` when staging);
  lab list UI (`app/lab/**` — show a "staging" badge where a scan's `env === 'staging'`);
  `app/api/lab/env/route.ts:9` (report `site.appEnv`); `app/api/checkout/route.ts` (metadata
  `env: 'staging'` when staging); `app/api/stripe/webhook/route.ts` (on staging ignore sessions that are
  **not** staging); `pages/api/shopify-install.js` (staging → 200 text "Shopify install is not available
  on staging"; use `process.env.APP_ENV === 'staging'` since pages/api JS can't easily import TS — or
  import `@/lib/site` if the build resolves it).

**Interfaces:** Consumes `site.isStaging`, `isStagingRow`, `isStagingSession`, `STAGING`.

- Followups run: on staging, if `?dry=1` absent → `403 { error: 'disabled on staging' }` (after the
  existing auth check).
- Job-specific write routes: on staging, load the row (by id or scan_id as each route already does) and
  return `409 { error: 'not a staging row' }` when `!isStagingRow(row)`.
- Unsubscribe on staging: render the same page, skip the `email_optouts` write, `console.log('staging: not recorded')`.
- Limits on staging: skip `registerScan`, `saveLeadScan`, and treat limit checks as allowed.

- [ ] **Step 1:** No new pure logic → no new unit test; verification is Task 9 (manual 7, 9).
- [ ] **Step 3:** Implement. Production branches must be byte-for-byte the same behaviour (guards wrapped in `if (site.isStaging)`).
- [ ] **Step 4:** `npm test`, `npx tsc --noEmit` pass.
- [ ] **Step 5:** Commit `"staging: guard writes to production rows, skip limits and lead writes, tag Stripe sessions and lab scans"`.

---

### Task 6: Server URLs

**Files (spec §10 Server + Appendix A):** `lib/scanJobs/runServer.ts:8-13`, `lib/scanJobs/finish.ts`
(`SITES`/`siteOrigin`, results link, images, privacy), `lib/followups/run.ts` (:37 unsubscribe, :62
results, :65-66 images), `lib/calls/bookings.ts:89-90,157`, `lib/fullReport/run.ts:275`,
`lib/fullReport/order.ts:25`, `lib/prospects.ts:15,35`, `app/api/report/test/route.ts:20,22`,
`app/api/report/feedback/route.ts:35`, `app/api/unsubscribe/route.ts:23`, `lib/call.ts` (:9 →
`site.callBase(locale)`, remove unused `CAL_URL`), `middleware.ts:6`, `app/api/leads/route.ts:14-22`.

**Interfaces:** Consumes `site.*` from Task 1. `siteOrigin(o)` keeps its export name and signature:
`(o) => o && site.isOwnOrigin(o, 'email-link') ? o : site.appPublicUrl`.

- `selfOrigin()` order: `SCAN_SELF_URL` → preview branch URL (unchanged) → `VERCEL_ENV==='production'`
  → `'https://audit.cxo.studio'` → `site.isStaging` → `site.scannerUrl` → `http://localhost:${process.env.PORT||3000}`.
- Hardcoded `'https://cxo.studio'` job origins → `site.appPublicUrl`; `/scan/...` links → `site.appUrl(...)`;
  images → `site.emailAssetUrl('cxo_studio_logo.png')`, `site.emailAssetUrl('email/louis.jpg')`.
- Do not change `lib/stripe.ts`, `app/api/bypass/route.ts`, `app/api/analyze_image/route.tsx` referer logic.

- [ ] **Step 1:** Add to `tests/site.test.mjs`: production `appUrl('/api/unsubscribe?j=1')` equals
  `'https://cxo.studio/scan/api/unsubscribe?j=1'` and `emailAssetUrl('email/louis.jpg')` equals
  `'https://audit.cxo.studio/scan/email/louis.jpg'` (pins G5 for the strings replaced here). Run → pass
  already (helpers exist) — that is fine; it guards the replacement.
- [ ] **Step 3:** Replace each site. **Step 4:** `npm test`, `npx tsc --noEmit` pass;
  `grep -rn "https://cxo.studio\|audit.cxo.studio" lib app middleware.ts` shows only allowed lines (spec §11 list).
- [ ] **Step 5:** Commit `"staging: server-side URLs from lib/site"`.

---

### Task 7: Client URLs, start page, portal

**Files:** `lib/base.ts`, `app/run/page.tsx` (:1034, :1429, :1448), `app/results/page.tsx` (:23 remove,
:133, :334, :342, :416), `app/report/page.tsx` (:92, :181), `app/order/page.tsx` (:81),
`app/admin/rules/page.tsx` (:46, :62 → `api('/checkpoints/refresh')`), Create `app/start/page.tsx`,
`public/portal/index.html`, `public/portal/` logo file, `lib/portal/clients.js:4`.

**Interfaces:** Consumes `site` (Task 1). `lib/base.ts` keeps exports `BASE`, `asset`, `api`,
`SCANNER_ORIGIN`, `START_URL` (now `site.startUrl()`), adds nothing else.

- `lib/base.ts`: `SCANNER_ORIGIN` = preview branch logic unchanged, else `site.scannerUrl`;
  `isScannerHost(h)` also true when `h === new URL(site.scannerUrl).hostname`.
- Logo/home links → `site.homeUrl()`; start links → `site.startUrl(locale)`; run redirect replaces the
  whole `START_URL.replace(...)` expression with `site.startUrl(fr ? 'fr' : undefined)`.
- `app/start/page.tsx`: client component; if `!site.isStaging` → render nothing and call `notFound()` from
  a server wrapper (split into `page.tsx` server component that checks and renders `StartForm`). Fields
  and target URL per spec §6; uses existing `cxo-btn` classes; shows the Part A banner when
  `process.env.NEXT_PUBLIC_STAGING_PROD_GUARDS !== 'live'` (add that key to the `next.config.js` env map
  in this task).
- Portal: `const API = location.pathname.startsWith('/scan/') ? '/scan/api' : '/api'` used in all five
  fetches; download the logo once into `public/portal/logo.png` (`curl -o`), reference it relatively in
  `index.html`; `lib/portal/clients.js` → `/scan/portal/logo.png` on staging via
  `process.env.APP_ENV === 'staging'`, else unchanged.

- [ ] **Step 3:** Implement. **Step 4:** `npx tsc --noEmit`, `npm run lint` (no new errors), `npm test`.
- [ ] **Step 5:** Commit `"staging: client URLs, local start page, portal API prefix"`.

---

### Task 8: URL guard script, docs

**Files:** Create `scripts/check-urls.mjs`; Modify `package.json` (`"check:urls": "node scripts/check-urls.mjs"`),
`.env.example` (document `APP_ENV`, `APP_PUBLIC_URL`, `SCANNER_URL`, `WEBSITE_URL`, `PORTAL_URL`,
`STAGING_PROD_GUARDS`, `EMAIL_SEND_IN_DEV`; fix `SCAN_SELF_URL` example to an origin), `README.md`
("Run staging locally" section; replace stale `OPENAI_API_KEY` / `.env.local.example` lines 20-23).

- `check-urls.mjs`: scan `app/ lib/ pages/ middleware.ts public/portal/` for
  `https?://(www\.)?(cxo\.studio|audit\.cxo\.studio|scan\.cxo\.studio|portal\.cxo\.studio)` and
  `cxo-(studio|scanner)-[^"'\s]*\.vercel\.app`; ignore `lib/site.ts`, comment-only lines (`//`, `*`), and
  the spec §11 allow-list; print `file:line` and exit 1 on any hit.
- README section: copy `.env.staging.example` → `.env.staging`, fill secrets by hand (env:pull returns
  placeholders), `npm run dev:staging`, open `http://localhost:3000/scan/start`, Stripe CLI command, the
  Part A banner meaning, don't commit the checkpoints snapshot file, emails land in `.staging-mail/`.

- [ ] **Step 1:** Run `npm run check:urls` before finishing the allow-list → it must flag nothing outside
  the allow-list (if it flags a real leftover, fix it in this task).
- [ ] **Step 4:** `npm run check:urls` → exit 0. **Step 5:** Commit `"staging: URL guard script and docs"`.

---

### Task 9: Whole-branch verification

No code unless a check fails (then fix in the owning file, re-run, commit `"staging: fix <what>"`).

- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run check:urls` → all pass.
- [ ] Production build with no new vars: `npx next build` → succeeds; `grep -rl "localhost" .next/static | head` → empty.
- [ ] `VERCEL_ENV=production APP_ENV=staging npx next build` → fails with the guard message.
- [ ] Launcher errors: missing file; template copy with no secrets (lists names, no values).
- [ ] Browser (claude-in-chrome), with a filled `.env.staging` **provided by the owner** (stop and ask if
  absent — do not invent or pull keys): run spec §11 manual checks 1–9, network tab filtered for
  `cxo.studio` must show no request except the three allowed website links when clicked. Save a GIF of the
  scan flow. Without owner keys, run checks 1, 2 and the start-page render with a dummy env and report
  the rest as not run.
- [ ] Report: what passed, what was not run and why, any production-path diffs worth a second look.
