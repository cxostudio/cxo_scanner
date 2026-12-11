# When a promotion runs, is it at the top of the homepage with its terms?

Airtable id: `recbtnaZ7nEchnx8O`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/3 right (33%), 0 false fails, 32 unstable, 32 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

When a promotion is running, is it visible at the top of the homepage with its terms?

**Pass when**

The current promotion (sale, code, bundle, gift with purchase) is in the announcement bar or hero, with what it is and its condition: code, threshold, percentage or end date. A menu link or tag ('Promotions', 'Sale') alone does not show the promotion.

**Fail when**

A store-wide or collection-wide promotion runs (a sale section, sitewide % off, a discount code offered in a pop-up) but is not shown at the top, or it says 'Big sale!' with no terms, or a countdown timer resets on reload (fake urgency).

**Not relevant when**

No campaign is running. A few products marked down (a -30% badge or a struck-through price on some product cards) are not a running promotion.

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

**Niche notes**

Luxury and premium brands often never discount: not relevant there.

**Short fix**

Put the running offer in the announcement bar or hero with its code or end date, linked to the sale products.
