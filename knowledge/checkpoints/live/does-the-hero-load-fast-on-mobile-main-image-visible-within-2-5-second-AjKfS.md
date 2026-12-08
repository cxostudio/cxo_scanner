# Does the hero load fast on mobile (main image visible within 2.5 seconds)?

Airtable id: `recOxBLy8NfUAjKfS`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 3/3 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Does the hero load fast on mobile (main image visible within 2.5 seconds)?

**Pass when**

Largest Contentful Paint on mobile is 2.5 seconds or less. Google field data (CrUX) when available, otherwise our lab test. The hero image is not lazy-loaded.

**Fail when**

LCP above 2.5 seconds, or the hero image is lazy-loaded, or a desktop-size image is served to phones.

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

Serve the hero image at mobile size in a modern format, never lazy-load it, and preload it.

**Sources**

web.dev on LCP: https://web.dev/articles/lcp
