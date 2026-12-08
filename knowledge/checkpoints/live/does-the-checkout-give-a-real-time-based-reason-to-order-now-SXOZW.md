# Does the checkout give a real, time-based reason to order now?

Airtable id: `recwXj9uJbO8SXOZW`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 7/7 right (100%), 0 false fails, 6 unstable, 0 couldn't check
- Second judge: 1/1
- Lab verdict: testing

## Rule

**Scanner question**

Does the checkout give an honest reason to complete the order now?

**Pass when**

The checkout shows a time-based reason that is true: a cart reservation timer ('Your cart is reserved for 9:58'), an order cut-off for a delivery day ('Order within 2h 14m for delivery tomorrow'), or a sale or discount end time that matches the store's real offer.

**Fail when**

The checkout shows no time-based reason at all (no timer, no cut-off, no end date), or shows a fake one: a timer that restarts on reload, or urgency the store cannot back up.

**Not relevant when**

Never. If the checkout is not visible, the answer is that we could not check.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Order summary

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Most credible for limited drops, event tickets, made-to-order slots and flash sales.

**Short fix**

Use only true urgency: a real reservation timer or a dispatch cutoff ('Order within 2 h, ships today').
