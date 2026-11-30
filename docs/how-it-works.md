# How the scanner works

What happens when, which API does it, and where the data goes. Diagrams render on GitHub.
Last updated: 30 Nov 2026. Keep it current when you change a flow.

- Site (cxo.studio, Astro repo `cxo-studio`): marketing pages, `/start` (questions), `/call` (Cal.com).
- Scanner (this repo, Next.js, `basePath: /scan`): served under cxo.studio/scan via a Vercel rewrite.
  Its own host is audit.cxo.studio. Every API below is `https://cxo.studio/scan/api/...`.

## 1. The big picture

```mermaid
flowchart LR
  V[Visitor] --> S["/start on cxo.studio<br/>questions"]
  S -->|Shopify| FS[Free scan<br/>/scan/run → /scan/results]
  S -->|other, B2B| CALL["/call<br/>Cal.com"]
  FS -->|buys €69/€89| PAY[Stripe Checkout]
  PAY --> REP[Paid report<br/>/scan/order → /scan/report]
  FS -->|€50k+| CALL
  REP --> CALL
  FS --> MAIL[(Emails<br/>Resend)]
  REP --> MAIL
  CALL --> MAIL
  FS --> LAB[(Lab<br/>labels, accuracy)]
  REP --> LAB
```

## 2. Free scan

The scan starts as soon as the visitor gives the URL, while they answer the other questions.
The AI judging waits until they reach the email step.

```mermaid
sequenceDiagram
  autonumber
  participant B as /start (browser)
  participant A as Scanner API
  participant BG as Background job
  participant AI as OpenRouter
  participant DB as Supabase
  B->>A: POST /api/precheck?url (is it Shopify?)
  B->>A: POST /api/scan/start {url}
  A->>DB: scan_jobs row (scan_id bg_…, no email)
  A-->>BG: capture (waitUntil)
  BG->>A: GET /api/resolve-product (homepage → best seller)
  BG->>A: POST /api/scan {phase: capture}
  Note over BG: browser screenshots, page facts, cart, PageSpeed
  B->>A: POST /api/scan/start/:id {action: answers}
  B->>A: POST /api/scan/start/:id {action: judge}
  BG->>AI: judge checkpoints (Gemini 2.5 Flash)
  B->>A: POST /api/scan/start/:id {action: email}
  B->>A: POST /api/leads (answers, email)
  A->>DB: leads, lead_scans
  BG->>DB: scan_jobs.status = done, snapshot
  BG->>A: results email (Resend), once
  B->>A: GET /api/scan/job/:id (polls on /scan/run)
  B->>B: /scan/results?id=…
```

- Checkpoints come from Airtable (`/api/conversion-checkpoints`, cached). Free scan: only Live ones; the
  results page shows the "Free scan" ones and locks the rest behind the report offer.
- Fallback: if the background job fails or is slow, `/scan/run` runs the classic scan in the browser
  (`POST /api/scan` in chunks, then `/api/scan/combine`, then `/api/scan/job/:id/done`).
- Test emails (`@cxo.studio`, `+test`): Live + Draft checkpoints, no homepage → best seller swap,
  everything unlocked, no offer. See `isTestEmail()`.
- Limits: per visitor (IP), per store and per email (`lib/usage`). Louis's browsers bypass them.

## 3. Paid report (€69 in the first hour after a scan, then €89)

```mermaid
sequenceDiagram
  autonumber
  participant R as /scan/results
  participant A as Scanner API
  participant ST as Stripe
  participant RUN as Report runner
  participant AI as OpenRouter
  participant DB as Supabase
  R->>A: GET /api/report/eligible (can we fill a cart on this store?)
  R->>A: GET /api/checkout → Stripe Checkout
  ST->>A: POST /api/stripe/webhook (paid)
  A->>RUN: startPaidReport → startReport
  RUN->>DB: parent job report_<order> + 3 page jobs (homepage, collection, product)
  loop each page, its own invocation
    RUN->>A: POST /api/report/page → runPage
    RUN->>A: POST /api/scan {reportJob} (cart + checkout captured on the product page)
    A->>AI: judge (Gemini 2.5 Flash, Sonnet double check on a few)
    RUN->>A: POST /api/report/locate → locatePage
    par
      RUN->>AI: pins on desktop + mobile screenshots
    and
      RUN->>AI: second judge (Gemini 2.5 Pro) on the lab's saved evidence
    end
    RUN->>DB: page job done: results + pins (+ "Worth checking")
  end
  RUN->>RUN: finalize when all pages are done
  RUN->>A: "Your report is ready" email, team alert if a page failed
  R->>A: /scan/order polls → /scan/report?id=<order>
```

- Report screen: `GET /api/report/:id` (results by area, signed screenshot links).
- Buyer actions: 3 rescans (`/api/report/:id/rescan`), thank-you page upload (`/api/report/upload`),
  "Is this wrong?" (`/api/report/feedback` → email to the team).
- Second judge: `lib/fullReport/referee.ts`, 200 s cap. Where the two judges say the opposite, the
  checkpoint becomes "Worth checking" (`status: unknown`, `check: true`, `first`, `second`): out of
  the score, shown dashed. If the second judge is slow or fails, the page ships without it.
- Stuck pages: the 5-minute cron re-runs them (`sweepStuckReports`).
- Test reports without paying: `POST /api/report/test {url, email}` (test emails only).

## 4. Emails (all through Resend, `lib/email`)

| When | Email | To | Code |
|---|---|---|---|
| Free scan done | Results (under €50k: report pitch; €50k+: call pitch) | Visitor | `lib/scanJobs/finish.ts` |
| 15 min before the 1-hour offer ends | Offer reminder (under €50k, not bought) | Visitor | `lib/followups/run.ts` |
| 24 h after the scan | "The fix I'd start with" (€50k+) | Visitor | `lib/followups/run.ts` |
| Day 5 | Case study (€50k+), last one | Visitor | `lib/followups/run.ts` |
| Report done | "Your full report is ready" | Buyer | `lib/fullReport/run.ts` |
| Call booked / moved | "New call" with their scan and report | Team (`FEEDBACK_TO`) | `lib/calls/bookings.ts` |
| 24 h before the call (8:00 to 21:00 their time) | Reminder with their report | Attendee | `lib/calls/bookings.ts` |
| 1 h before the call | Join link | Attendee | `lib/calls/bookings.ts` |
| Page failed, feedback | Alerts | Team | `lib/fullReport/run.ts`, `/api/report/feedback` |

Stops: unsubscribe link (`email_optouts`), one of each per address ever (`scan_followups`), bought →
no offer reminder, call booked → no more follow-ups. Never sent to forte.test.only@gmail.com or
`NO_EMAIL_TO` (`lib/email/send.ts`).

## 5. Calls (Cal.com)

```mermaid
sequenceDiagram
  autonumber
  participant P as /call or /start (site)
  participant C as Cal.com
  participant A as Scanner API
  participant DB as Supabase
  P->>C: embedded calendar (name, email, website pre-filled, metadata[source])
  C->>A: POST /api/cal/webhook (signed, CAL_WEBHOOK_SECRET)
  A->>DB: call_bookings (booked / rescheduled / cancelled)
  A->>A: "New call" alert to the team, with their scan / report
  Note over A: cron every 5 min: 24 h and 1 h reminders, no follow-ups for booked emails
```

Every "Book a call" link is built by `lib/call.ts` (cxo.studio/call?name&email&store&source).

## 6. Scheduled jobs (vercel.json)

| Schedule | Route | Does |
|---|---|---|
| Every 5 min | `/api/followups/run` (`CRON_SECRET`) | stuck reports, call reminders, follow-up emails |
| Daily 00:00 | `/api/checkpoints/refresh` | reloads checkpoints from Airtable |
| Daily 03:00 | `/api/keep-alive` | keeps Supabase awake |

## 7. Lab and accuracy

```mermaid
flowchart TD
  SC[Every scan: POST /api/scan] -->|test email| T[Lab: Test scans]
  SC -->|customer free scan| F[Lab: Free scans]
  SC -->|paid report page| P[Lab: Paid reports]
  T --> L[Label each checkpoint<br/>blind or review]
  F --> L
  P --> L
  L --> CMP[Compare: you · scanner · second judge]
  P -->|second judge from the report| CMP
  T -->|button: second opinion| CMP
  CMP --> D[Disputes page]
  L --> ACC[Accuracy per checkpoint]
  ACC -->|90%+ on 5 stores, 3 if Measured| LIVE[Louis promotes to Live<br/>/api/lab/promote → Airtable]
  D -->|rule unclear| RW[Rewrite rule in Airtable<br/>re-judge, no new scan]
```

- Storage: Supabase bucket `test-scans` (screenshots, evidence, answers, labels). Only test scans send
  their lab id back to the results page (a lab id there means test mode: everything unlocked).
- Pages (all need `?key=LAB_KEY`): `/scan/lab`, `/scan/lab/<id>`, `/scan/lab/queue`, `/scan/lab/disputes`,
  `/scan/lab/review`, `/scan/lab/drafts`, `/scan/admin/leads`, `/scan/admin/prospects`.
- Cost per scan (both judges) is shown in the lab.

## 8. Prospects (outbound, Louis only)

`/scan/admin/prospects`: paste stores → `POST /api/admin/prospects` creates jobs `prospect_…` with no
email → the page runs `POST /api/admin/prospects/run?id=` two at a time (`runInBackground`, the same
free scan) → a drafted message per store (`lib/prospects.ts`). Nothing is emailed to prospects.

## 9. Where things live

| What | Where |
|---|---|
| Checkpoints (questions, rules, status Live / Draft / Off, method) | Airtable, table Conversion Checkpoints |
| Leads, answers | Supabase `leads`, `lead_scans` |
| Every scan and report, with results | Supabase `scan_jobs` (`bg_…` free, `report_…` paid, `prospect_…`) |
| Follow-ups sent, opt-outs | Supabase `scan_followups`, `email_optouts` |
| Calls | Supabase `call_bookings` |
| Report screenshots | Supabase bucket `reports` (private, signed links) |
| Lab | Supabase bucket `test-scans` |
| Environment variables | Vercel only, names in `.env.example` |

| Service | Used for |
|---|---|
| OpenRouter | AI judges: Gemini 2.5 Flash (main), Claude Sonnet 4.5 (double check), Gemini 2.5 Pro (second judge) |
| Gemini API | Pins on report screenshots |
| Browserbase | Remote browser for stores that block ours |
| Google PageSpeed | Speed checkpoints |
| Resend | All emails |
| Stripe | Report payment |
| Cal.com | Calls (webhook to us) |
