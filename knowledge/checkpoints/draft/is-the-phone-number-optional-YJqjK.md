# Is the phone number optional?

Airtable id: `recMmrb4rP1lYJqjK`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 1/2 right (50%), 1 false fails, 17 unstable, 15 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Is the mobile number field optional unless required for shipping purposes?

**Pass when**

The phone field is labelled optional (for example "Phone (optional)"), or there is no phone field, or it is required with a stated reason (the carrier needs it for delivery updates).

**Fail when**

A phone field is shown without an optional label and without a reason. Checkouts mark the optional fields, so a phone field that does not say optional counts as required, even without an asterisk.

**Not relevant when**

Never. If the checkout is not visible, the answer is that we could not check.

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

Make phone optional, unless your carrier needs it.
