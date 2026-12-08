# Are videos compressed and loaded only when needed?

Airtable id: `recBOqpDJKwLNtjM1`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 17/18 right (94%), 1 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Is video content optimized?

**Pass when**

Videos are compressed, have a poster image, are muted for autoplay, and do not load until visible (unless it is the hero).

**Fail when**

Heavy videos load on page load, delaying the page, or autoplay with sound.

**Not relevant when**

No video on the site.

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

Compress videos, add a poster image, and load them only when they scroll into view.
