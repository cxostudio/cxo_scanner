# Are images and files served from a CDN?

Airtable id: `recEDZPtvg4HScth9`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 7/7 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Is a Content Delivery Network (CDN) in use?

**Pass when**

Static files are served through a CDN.

**Fail when**

Images and scripts come from a single origin server far from the shopper.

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

Serve images, CSS and scripts through a CDN close to your shoppers.
