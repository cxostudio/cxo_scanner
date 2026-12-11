# Is the form easy to fill: one column and labels always visible?

Airtable id: `recmZrtJXop98UEWx`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Is the form easy to fill: one column and labels always visible?

**Pass when**

Fields are in one column (short pairs like first/last name or postcode/city can share a row) and each field shows its label or a floating label, not a placeholder that disappears. Shopify's standard checkout passes.

**Fail when**

Two or more columns of unrelated fields, or placeholder-only labels that disappear when typing.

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

Use a single-column form with labels that stay visible.
