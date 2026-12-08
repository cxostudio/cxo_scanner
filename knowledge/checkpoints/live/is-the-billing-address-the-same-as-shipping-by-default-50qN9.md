# Is the billing address the same as shipping by default?

Airtable id: `recPPe9PDgvy50qN9`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 10/10 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: 1/1
- Lab verdict: ready

## Rule

**Scanner question**

Is every detail asked only once (billing same as shipping by default)?

**Pass when**

'Billing address same as shipping' is preselected, and nothing is asked twice.

**Fail when**

The billing address must be typed again by default, or details from an earlier step are asked again.

**Not relevant when**

The billing section is not on the captured step (three-page checkout).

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

Preselect 'Billing same as shipping' and never ask for the same detail twice.
