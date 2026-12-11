# Are at least two shopping benefits (shipping, returns, guarantee) visible in the first screen?

Airtable id: `recFTSjmOpDrdWa3D`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 1/2 right (50%), 1 false fails, 34 unstable, 34 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Are your shopping benefits (shipping, returns, guarantee) visible in the first screen?

**Pass when**

At least two concrete benefits (free or fast shipping, free returns, guarantee, payment in installments) are visible without scrolling, in the announcement bar, the hero or a benefit bar under the header. Specific beats generic: 'Free returns within 30 days' rather than 'Great service'.

**Fail when**

Fewer than two shopping benefits visible without scrolling: a single benefit fails, however concrete. A free gift with purchase, a discount or a promotion is not a shopping benefit (shipping, returns, guarantee, payment). Also fail when benefits only appear in the footer or FAQ, or only as vague claims ('Great service').

**Not relevant when**

Never.

**Seen in**

First screen

**Device**

Both

**Page area**

Hero

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Add a slim benefit bar under the header: shipping threshold, returns window, one guarantee.

**Sources**

VWO homepage best practices: https://vwo.com/blog/7-ecommerce-homepage-best-practices/
