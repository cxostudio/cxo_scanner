# When a discount applies, does the cart show the total saving?

Airtable id: `recXdelBogo24gXRs`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 14/16 right (88%), 1 false fails, 1 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Is the shopper shown how much they will save on their entire purchase near the main CTA?

**Pass when**

When anything is discounted, a 'You save €X' line sits near the total. If the offer ends on a date, the date is shown too.

**Fail when**

Discounts are applied but the total saving is not shown, or the code only appears as a cryptic line.

**Not relevant when**

Nothing in the cart is discounted and no code is applied: no struck-through price, no discount line. Not showing a saving that does not exist is not a fail.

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

**Short fix**

Add a 'You save €X' line above the checkout button whenever a discount applies.
