# When the checkout asks for a phone number, does it say why?

Airtable id: `reciehb4gBXeSR4pm`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 0/2 right (0%), 2 false fails, 19 unstable, 17 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

When the checkout asks for a phone number, does it say why?

**Pass when**

A short hint next to the phone field says what it is used for ('Only for delivery updates'). A (?) icon counts only if its text is visible; an icon alone is a fail.

**Fail when**

Phone is requested with no explanation.

**Not relevant when**

The checkout does not ask for a phone number.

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

Add a one-line hint under the phone field ('Only used for delivery updates').
