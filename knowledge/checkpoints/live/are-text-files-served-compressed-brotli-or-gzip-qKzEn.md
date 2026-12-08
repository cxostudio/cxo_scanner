# Are text files served compressed (Brotli or gzip)?

Airtable id: `recJIKYF3A1cqKzEn`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 74/74 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Is Gzip compression enabled?

**Pass when**

Text files are compressed (gzip or Brotli).

**Fail when**

Uncompressed HTML, CSS or JS.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Technical

**Check method**

Measured

**Niches**

All

**Short fix**

Turn on Brotli or gzip compression for HTML, CSS and JavaScript.
