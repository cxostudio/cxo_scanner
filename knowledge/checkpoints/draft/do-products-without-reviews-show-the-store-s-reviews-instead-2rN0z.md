# Do products without reviews show the store's reviews instead?

Airtable id: `rechKY1khGHl2rN0z`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 0/1 right (0%), 0 false fails, 50 unstable, 49 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

If specific product reviews are not available, are overall company reviews displayed to maintain social proof?

**Pass when**

A product without its own reviews still shows store-wide proof: the overall store rating, store reviews, or a section of customer testimonials about the brand.

**Fail when**

'No reviews yet' and nothing else, while the store has reviews elsewhere.

**Not relevant when**

The product has its own reviews.

**Seen in**

Buy box, Gallery, Page sections

**Device**

Both

**Page area**

Reviews and social proof

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Show store reviews (or your Trustpilot score) on products that have no reviews yet.
