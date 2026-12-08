# Are customer photos featured where shoppers see them, not buried in reviews?

Airtable id: `recy3ghSc1IY6x9lf`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 14/19 right (74%), 2 false fails, 3 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Are photos of customers using the product featured on the product page?

**Pass when**

Photos or videos of real customers using the product are featured where shoppers see them without digging: in the gallery, in a customer photo or UGC section, or as a photo strip at the top of the reviews ('Customer photos', a row of review images).

**Fail when**

No customer photos on the page, or only the odd photo attached to one review inside the review list (shoppers have to scroll through reviews to find it). Written reviews or testimonials, even with names and stars, do not count: this checkpoint is about pictures.

**Not relevant when**

Brand-new products without customers yet.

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

**Code check**

Pictures, not words: a pass that cites written reviews or testimonials without customer photos or videos becomes a fail.

**Short fix**

Ask for photo reviews (with a small reward) and show them in the gallery.
