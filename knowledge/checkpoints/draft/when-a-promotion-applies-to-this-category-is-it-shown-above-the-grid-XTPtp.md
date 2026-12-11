# When a promotion applies to this category, is it shown above the grid?

Airtable id: `recin5p14RpTXTPtp`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 12 unstable, 12 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Are category-specific promotions or banners displayed at the top of the page?

**Pass when**

When a promotion applies to this category, a slim banner above the grid states it with its terms, without pushing products below the first screen.

**Fail when**

A promotion is running on these products but is not mentioned, or the banner is so tall it hides the products.

**Not relevant when**

No promotion is running on this category. A sitewide announcement bar (first-order discount, free shipping) is not a category promotion and does not count either way.

**Seen in**

First screen

**Device**

Both

**Page area**

Hero

**Check method**

Manual (audit only)

**Niches**

All

**Code check**

No promotion: a fail that says no category promotion is running (only a sitewide bar) becomes not relevant.

**Short fix**

Add a one-line promo strip above the grid with the code or end date.

## Lessons

- 2026-11-09 · https://www.livemomentous.com/collections/shop-all · note: Here on the screenshot, we don't see any category-specific promotions or banner displays on top of the page, so I would not consider this a pass. But it seems like we are on the German European website, while I think the justification right now here: I see the scan is from the US.
- 2026-11-09 · https://kyliejennercosmetics.eu/collections/best-sellers · note: In my opinion, there should be a promotion running on this category. Maybe it's not full, as the scanner is saying, but maybe it's just not relevant.
