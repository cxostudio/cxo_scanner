# Is the cart focused on products, total and checkout, with nothing pushing them away?

Airtable id: `recgjedKqEOCPlQRj`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 15/16 right (94%), 1 false fails, 1 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Is the cart focused on products, total and checkout, with nothing pushing them away?

**Pass when**

Products, total and the checkout button are the main elements. Add-ons, gift options and messages are secondary. A total and checkout button pinned to the bottom of the drawer, visible in the mobile cart screenshot, passes even when add-ons sit above.

**Fail when**

The checkout button is not visible in the mobile cart screenshot because banners, upsells, notes or gift options push it below the fold.

**Not relevant when**

Never.

**Seen in**

Cart

**Device**

Both

**Page area**

Cart drawer

**Check method**

AI + measured

**Niches**

All

**Short fix**

Move order notes and gift options to collapsible links and keep add-ons below the items.

## Lessons

- 2026-11-09 · https://doreandrose.com/products/deep-face-sleep-mask-black · note: I do not agree. It is true that it's pretty busy, and "Complete your order" plus the "Add a gift bag" items are just really adding more noise to the cart. However, I think the subtotal and the checkout buttons have the z-index enabling them to be always on top.
