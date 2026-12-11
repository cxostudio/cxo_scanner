# Is the star rating and review count shown next to the title?

Airtable id: `rectyUC9T4WUfFYvc`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Are product ratings displayed near the product title?

**Pass when**

Stars or a score AND a review count are visible right above or below the title (first screen, near the price).

**Fail when**

No rating near the title, a rating without a count, a star widget showing 0 reviews ('(0)'), or reviews only further down the page.

**Not relevant when**

Brand-new product with zero reviews is still a fail (show the store rating instead). Not relevant only for made-to-order B2B quotes.

**Seen in**

Buy box

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Fashion and home: a store-level rating (Trustpilot, Google) near the title also passes.

**Short fix**

Show the star rating and review count under the title, linked to the reviews section.
