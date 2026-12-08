# Do static files carry long cache lifetimes?

Airtable id: `receyw3XXgQfA6ylx`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 5/5 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Is browser caching enabled?

**Pass when**

Static files carry long cache headers, so returning visitors load faster.

**Fail when**

No or very short caching on images, CSS and JS.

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

Set long cache lifetimes for images, CSS and scripts.
