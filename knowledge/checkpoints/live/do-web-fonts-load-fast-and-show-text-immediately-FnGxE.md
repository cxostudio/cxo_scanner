# Do web fonts load fast and show text immediately?

Airtable id: `rech8DlQso3uFnGxE`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 21/21 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Are the web fonts optimized?

**Pass when**

Two font families at most, in WOFF2, with font-display: swap so text shows immediately.

**Fail when**

Many font files or weights, or invisible text while fonts load.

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

Use at most two font families in WOFF2, only the weights you use, with font-display: swap.
