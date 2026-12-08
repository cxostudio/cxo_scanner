# Does the product page say what shipping costs?

Airtable id: `rec62ttMsx3Yk5lY6`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 19/19 right (100%), 0 false fails, 2 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Are shipping costs and options clear before adding to cart?

**Pass when**

Near the price, in a delivery tab or in the announcement bar: what shipping costs (an amount, or a full rule 'free over €X, otherwise €Y'), the main options (standard, express, pick-up point), and whether VAT is included. Free shipping on every order also passes: the cost is known.

**Fail when**

No shipping information on the product page, so costs are a surprise in checkout. Also fail: only a free-shipping threshold ('Livraison offerte dès 65€') without what shipping costs below it. A threshold alone is never a pass.

**Not relevant when**

Digital products (downloads, gift cards sent by email, online courses): nothing ships.

**Seen in**

Buy box, First screen

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

All

**Code check**

Threshold only: a pass that only mentions a free-shipping threshold, with no shipping cost, becomes a fail.

**Short fix**

Add a 'Delivery' line under the button: 'Free over €50, otherwise €4.95. Express available.'

**Sources**

Baymard cart abandonment research (extra costs are the top reason): https://baymard.com/lists/cart-abandonment-rate

## Lessons

- 2026-11-09 · https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips · note: The product doesn't seem to be deliverable. It seems like the main action is to find a store, so I don't think you can ship it anywhere.
