# Does the cart say what shipping will cost before checkout?

Airtable id: `recBVdoZfPXnwY7Ys`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 15/16 right (94%), 1 false fails, 2 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Does the cart say what shipping will cost before checkout?

**Pass when**

The cart states what shipping costs: an amount, 'Free shipping' applied to this order, or a full rule ('Free over €50, otherwise €4.95'). Prices say whether tax is included ('incl. VAT') or show estimated tax.

**Fail when**

Only 'Shipping calculated at checkout' with no cost or rule anywhere in the cart, or only a free-shipping threshold or progress bar ('Spend $14 to unlock free shipping') without saying what shipping costs below it. A threshold alone is never a pass. A shipping estimator the shopper must fill in, or a 'Tax included' line, does not say what shipping costs either.

**Not relevant when**

The cart holds only digital products (downloads, e-gift cards, online courses): nothing ships.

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

EU: prices include VAT, so an 'incl. VAT' note is enough. US: show estimated sales tax or say it is added at checkout.

**Code check**

Threshold only: a pass that only mentions a free-shipping threshold, a progress bar, 'calculated at checkout' or a shipping estimator, with no shipping cost, becomes a fail.

**Short fix**

Replace 'Shipping calculated at checkout' with your actual rule, e.g. 'Free shipping over €50, otherwise €4.95'.

**Sources**

Baymard cart abandonment research (extra costs are the top reason): https://baymard.com/lists/cart-abandonment-rate

## Lessons

- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: It says the shipping will be calculated later, but it doesn't really say how much the shipping will cost, so I do not agree with the checkpoint here. I don't know if this is something we need to review in the checklist and table, but in the end, we don't know how much the shipping will cost. We just know it will be calculated later.
- 2026-11-09 · https://martinecosmetics.com/products/brow-bitch-americano · note: It says that shipping can be free, after a certain threshold. But doesnt say how much shipping costs.
- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: It says the shipping will be calculated later, but it doesn't really say how much the shipping will cost, so I do not agree with the checkpoint here. I don't know if this is something we need to review in the checklist and table, but in the end, we don't know how much the shipping will cost. We just know it will be calculated later.
- 2026-11-09 · https://gigi-store.be/products/ceinture-azure · note: So here again, I think the scanner got it wrong. The cart does state how much money is left in the cart to reach a free shipping threshold. One is the pickup point, and one is the house delivery, but it never, ever says how much the shipping is actually costing in the cart itself. It just tells when it's free, which are two different things, in my opinion. For that reason, I would say fail.
