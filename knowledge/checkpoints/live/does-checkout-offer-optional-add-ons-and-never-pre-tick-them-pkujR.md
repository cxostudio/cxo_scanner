# Does checkout offer optional add-ons, and never pre-tick them?

Airtable id: `recw4QFChhg9pkujR`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 7/7 right (100%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Does the checkout contain order bumps (e.g., “Skip the queue,” “Urgent shipping, "Gift packaging”) with small additional costs?

**Pass when**

At least one optional add-on is offered before payment and left unticked: a product to add ('Add to order'), gift wrap, priority shipping, a sample, or shipping protection the shopper can choose.

**Fail when**

No add-on is offered in checkout, or an add-on is already ticked or already in the order (for example shipping insurance added by default).

**Not relevant when**

Never.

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

**Short fix**

Add one or two small, unticked add-ons (gift wrap, priority shipping) near the order summary.
