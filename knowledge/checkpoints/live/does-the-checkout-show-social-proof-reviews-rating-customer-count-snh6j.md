# Does the checkout show social proof (reviews, rating, customer count)?

Airtable id: `recZFTVmJkjcsnh6j`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/2 right (50%), 1 false fails, 18 unstable, 17 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the checkout show social proof (reviews, rating, customer count)?

**Pass when**

Real reviews, a review-platform rating or a customer count near the order summary (Dore & Rose's Trustpilot reviews, Icon's 'Excellent' Trustpilot block, Loop's '14,000,000+ earplugs sold').

**Fail when**

No social proof anywhere in the checkout. Platform limits (e.g. custom blocks needing Shopify Plus) are not an excuse: it is still a fail.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Both

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Add a reviews block or rating near the order summary.
