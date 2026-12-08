# Does the site pass Google's Core Web Vitals on mobile (LCP, INP, CLS)?

Airtable id: `rec7nzBOS46ENhUiQ`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 11/11 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Does the site pass Google's Core Web Vitals on mobile (LCP, INP, CLS)?

**Pass when**

Google field data (CrUX) for the site shows 'Good' on mobile for all three: LCP 2.5 s or less, INP 200 ms or less, CLS 0.1 or less. Without field data, our lab test meets the same thresholds.

**Fail when**

One or more Core Web Vitals in 'Needs improvement' or 'Poor' on mobile.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Mobile only

**Page area**

Technical

**Check method**

Measured

**Niches**

All

**Short fix**

Start with the biggest offender in PageSpeed Insights: usually the hero image (LCP) or app scripts (INP).

**Sources**

web.dev on Core Web Vitals: https://web.dev/articles/vitals
