# Does the cart suggest a relevant, low-priced add-on?

Airtable id: `recaOn94y8pUSo5JK`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 25/31 right (81%), 1 false fails, 3 unstable, 1 couldn't check
- Second judge: 4/5
- Lab verdict: testing

## Rule

**Scanner question**

Does the cart suggest a relevant, low-priced add-on?

**Pass when**

The cart (drawer or page) suggests one to three complementary products that can be added in one tap: an accessory, refill, care product or matching item for what is in the cart.

**Fail when**

No suggestion, or only other versions of the same product (other flavors, other models of the same item), or a block of upsells that pushes the checkout button down on mobile.

**Not relevant when**

Single-product stores with nothing to add.

**Seen in**

Cart

**Device**

Both

**Page area**

Cart drawer

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Beauty: travel size or a matching product. Fashion: socks, care kit. Food: a second flavour. Electronics: cable, case, warranty.

**Code check**

Pricier: a pass whose suggested product costs as much as or more than the item in the cart becomes a fail. The judge must compare both prices; when the cart item's price is not visible, the answer is unknown.

**Short fix**

Suggest one to three low-priced, complementary add-ons in the cart, below the items, with one-tap add.

## Lessons

- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: Here in the screenshot, I think we only have the cart page, but I think on the real live website, we can actually have the cart drawer, which probably most users are going through. And in there, you can actually see the add-on. So for that reason, I would suggest that the scanner is actually pass. The answer is pass, and not what the scanner said. Again, maybe the screenshots are just wrong.
- 2026-11-09 · https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips · note: There is Aran, but it's actually more expensive than the chips.
- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: Here in the screenshot, I think we only have the cart page, but I think on the real live website, we can actually have the cart drawer, which probably most users are going through. And in there, you can actually see the add-on. So for that reason, I would suggest that the scanner is actually pass. The answer is pass, and not what the scanner said. Again, maybe the screenshots are just wrong.
