# Does the cart show how far the shopper is from free shipping, and confirm when it is reached?

Airtable id: `reccfx7LCjXqEoyRL`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 42/43 right (98%), 1 false fails, 0 unstable, 1 couldn't check
- Second judge: 3/3
- Lab verdict: ready

## Rule

**Scanner question**

Does the cart show how far the shopper is from free shipping, and confirm when it is reached?

**Pass when**

The cart shows the amount left to unlock free shipping (or the next reward), ideally with a progress bar, and switches to a confirmation ('You've got free shipping') once reached.

**Fail when**

The store has a threshold but the cart does not mention it, or the message never changes when the threshold is reached.

**Not relevant when**

Free shipping on every order, or no threshold at all.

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

Add a free-shipping progress bar at the top of the cart that turns into a confirmation once reached.
