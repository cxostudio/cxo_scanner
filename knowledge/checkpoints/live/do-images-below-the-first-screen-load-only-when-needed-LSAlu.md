# Do images below the first screen load only when needed?

Airtable id: `rec3kmxGigBELSAlu`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 23/23 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Is lazy loading enabled for images and videos?

**Pass when**

At least 30% of images load lazily (loading=lazy, data-src or a lazy class), and the first visible images do not.

**Fail when**

Fewer than 30% of images are lazy, so the page downloads images shoppers may never see.

**Not relevant when**

Fewer than 5 images on the page.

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

Lazy-load images and videos below the first screen, never the first visible image.
