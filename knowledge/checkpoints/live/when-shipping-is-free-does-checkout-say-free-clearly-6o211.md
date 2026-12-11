# When shipping is free, does checkout say 'Free' clearly?

Airtable id: `recRuzk4g4Dh6o211`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 14 unstable, 14 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Is free shipping highlighted clearly during checkout when applicable?

**Pass when**

This order qualifies for free shipping, and the shipping option and the shipping line say 'Free' (not '€0.00').

**Fail when**

This order qualifies for free shipping, but shipping shows €0.00 without saying it is free, or a paid option is preselected.

**Not relevant when**

This order does not qualify for free shipping (shipping is charged), or the shipping options could not be shown. A free-shipping threshold or upsell message is not what this checks.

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

When the order qualifies, label shipping 'Free' (not €0.00) and preselect it; when not, say how much is missing.
