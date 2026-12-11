# Does the cart icon show how many items are in the cart?

Airtable id: `recdkYxD8QVU9j14p`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 6/6 right (100%), 0 false fails, 1 unstable, 2 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Does the cart icon display the number of items currently in the cart?

**Pass when**

After adding one item, the cart icon shows "1" (badge, number or "Cart (1)").

**Fail when**

After adding one item, the icon shows no number.

**Not relevant when**

The add-to-cart test cannot run (non-Shopify, bot wall): then "couldn't check", never fail.

**Seen in**

Header, Menu

**Device**

Both

**Page area**

Header

**Check method**

Measured

**Niches**

All

**Short fix**

Show a number badge on the cart icon as soon as an item is added.
