# Scanner changelog

What changed, why, and how to undo it. Newest first. Rules, accuracy and lessons per checkpoint are in
`knowledge/checkpoints/` (nightly snapshot); this file is for decisions about the engine and the offer.

## 8 Dec 2026: launch on LinkedIn

### Paid report hidden from the public
- **Why:** the LinkedIn lead-magnet launch (9 Dec) only promotes the free scan; the paid report is not ready to sell.
- **What:** one switch, `NEXT_PUBLIC_PAID_REPORT` (`lib/paidReport.ts`), off by default. Off means:
  - results page: no "full report" sentences, counts, locked rows, offer, price or "Get the full report" step;
  - stores at €50k/month and up keep "Book my CRO Audit call"; stores under €50k get **no next step**;
  - results email: no report line; the €69 offer follow-up email is not sent;
  - `/api/checkout` refuses everyone except CXO studio test emails.
- **Still works:** report links (`/scan/report?id=…`) and creating a report without payment for CXO studio
  emails (`POST /scan/api/report/test`), used for the UGC creators.
- **Undo:** set `NEXT_PUBLIC_PAID_REPORT=on` in Vercel (Production) and redeploy.

### Money in the store's own currency
- **Why:** "€15k per month" on a US store reads as "not for me". The amount follows the store, the ad copy never names a currency.
- **What:** the scan reads the product price's currency (structured data, meta tags, Shopify analytics) and the
  results page and results email show the monthly amount in it ($, £, €…). No conversion: the /start revenue
  answers are rough ranges. Euros when the currency cannot be read.
- **Home currency, not the shopper-facing one:** the scanner runs in Frankfurt, so stores with country pricing
  show it EU prices. The structured data's currency is the store's home currency (what the owner counts
  revenue in): Allbirds comes out in $, State of Art in €.
- **Later:** show the /start revenue ranges in the visitor's currency (website repo).

### Free scan: 50 checkpoints, chosen on lab evidence
- 7 pulled (2+ false fails in the lab): mobile search, gallery proportions, variant tap size, desktop thumbnails,
  packshot background, installments, footer payment logos. They stay in the paid report.
- Added (0 false fails): sticky add-to-cart bar, images light, body text readable, tap targets, reviews fit,
  page fits the phone screen, page stays stable while loading.
- Airtable "Free scan readiness" (Keep / Fix / Pull) decides from now on.

### Free scan capture
- The light capture now also opens the mobile menu, tests the sticky add-to-cart bar and measures tap targets
  (all three ran in the paid report only). No measurable extra wait.
- Google PageSpeed stays paid-report only: in the free scan it added 10 to 22 s and timed out on 2 of 3 stores.
  Core Web Vitals left the free scan for that reason. Airtable field "Free scan vs paid report" records every
  checkpoint checked differently in the two.

### Pins
- The buy box, the price, the whole gallery and the size picker are found on the page; buy-box findings never
  land on another product's card; each finding stays in its Airtable "Page area".

### Lab knowledge owned
- Lab numbers and written lessons sync to Airtable (Lab labelled / accuracy / false fails / unstable / second
  judge / verdict / lessons), from the lab's "Sync to Airtable" button and nightly.
- Nightly GitHub workflow saves rules, accuracy, lessons and labels to `knowledge/`.

### Score
- "Not relevant" and "couldn't check" never count as a pass. More than 20% "couldn't check": no score, no lead
  email, alert to info@cxo.studio.

### AI model
- `google/gemini-2.5-flash` was retired on OpenRouter (every AI check came back "couldn't check").
  Main model `google/gemini-3.7-flash`, backup `google/gemini-2.5-pro` when a model is gone.

## 9 Dec: results page screenshots and pins (Dr Squatch feedback)
- Cookie banners on result screenshots: banner closed 3 times (load, +1.8 s, right before the shot), also inside shadow roots, plus known consent apps hidden (Transcend, Osano, TrustArc, Termly, Sourcepoint, iubenda, Axeptio, tarteaucitron) and any fixed box talking about cookies/privacy. Undo: app/api/locate/route.ts closeConsent.
- Delivery, shipping and returns findings pin on the buy box line itself ("Get it by", "Free shipping", "30-day returns") instead of the add-to-cart button: anchors a4/a5/a6. Undo: remove the `lines` block in locate.
- Full-page screenshot height raised: desktop 2600 → 5200 px, mobile 3600 → 7000 px (Dr Squatch stopped before reviews and FAQ).

## 9 Dec: UGC creator emails, test mode for cxo.studio only
- Andrew (UGC) used andrew+test@gmail.com: +test put him in test mode (homepage scanned as is, 78 checks with Drafts, lab view), 17 couldn't run, results email blocked. Not what visitors see.
- Test mode (lab, Drafts, no homepage → best seller switch) is now @cxo.studio only (lib/conversionCheckpoints/pageType.ts isTestEmail).
- +test addresses and UGC creators get the normal visitor flow with no daily or per-store limit (lib/usage/creators.ts isLimitFree). Creators are listed as SHA-256 hashes (public repo). Website /start sends +test emails through the background scan like everyone (cxo-studio Onboarding.astro).
- Undo: restore the +test regex in isTestEmail and in Onboarding.astro.

## 9 Dec: Gymshark feedback (Louis review of the free scan)
- Phone preview on results: dashed line where an iPhone's first screen ends (665 px of the 844 px capture). Judge told the same: first screen on a phone = top 665 px. Gymshark's price at 710 px was correctly "below the fold" but looked visible in the preview.
- Floating add-to-cart bars (Gymshark mobile) are no longer hidden on the pin screenshot, so button findings pin on the button, not the size picker.
- Sticky add-to-cart: when the button follows the buy box then scrolls away, the evidence now says so (still a fail).
- Judge: when an answer only exists inside a closed tab or drawer, the evidence quotes it ("Free 30-day returns is written, but only inside the Delivery & Returns panel"). Gymshark's 30-day policy was read; the verdict stood, the wording was poor.

## 9 Dec: same page, same answer + accuracy fixes
- Verdict memory (lib/scanV2/memory.ts): the AI's verdicts for a page are reused for 24 h when the page text (numbers ignored), the checkpoint definition, the deployed code and the model are all unchanged. Anything else is judged fresh. Measured checks always rerun. Lab re-judge never uses it. Off switch: SCAN_MEMORY=off. Stored in Supabase Storage bucket verdict-memory.
- Footer tap targets: the evidence now describes the cramped links (Gymshark said "59px apart, under the 36px a thumb needs").
- Price: measured on mobile (mobileFacts.priceDisplay: font size and weight vs body and title, distance from the top). Gymshark: $22 at 14px bold, body 14px, title 24px, 710px down.
- Mobile menu: custom-element menu buttons are found (rothys.com <sl-button class="js-menu-toggle">); the cart toggle is told apart by its tag.

## 9 Dec: stores seen as their home shoppers see them
- The scanner runs in Frankfurt; stores selling abroad showed us their EU store (rothys.com/en-de, glossier.com/en-de: EU prices, banners, shipping lines). Capture and the pin screenshots now read the store's home country from Shopify's /meta.json, set Shopify's country and currency cookies (localization, cart_currency), drop a foreign locale folder (/en-de), and go back once if an app redirects anyway. Stores we can't read, or that block by IP, are scanned as before. Undo: homeMarket in lib/scanV2/capture.ts and the block in app/api/locate/route.ts.
