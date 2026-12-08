# Has the store tested a one-page checkout against several steps?

Airtable id: `recWRP5tUfrR3B4rI`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 11/11 right (100%), 0 false fails, 11 unstable, 0 couldn't check
- Second judge: 1/1
- Lab verdict: testing

## Rule

**Scanner question**

Does the store run Shopify's one-page checkout (or has it tested it against three pages)?

**Pass when**

Never from the outside: whether the layout was tested cannot be seen on the page. This checkpoint is a test recommendation.

**Fail when**

Always: say which layout the store uses. One page (contact, delivery, shipping and payment on one page with one pay button): test a multi-step checkout against it. Several steps (a breadcrumb like Information > Shipping > Payment): test a one-page checkout. Results vary by store, so the answer is a test, not a switch.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Checkout form

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

A/B test a one-page checkout against your multi-step checkout.
