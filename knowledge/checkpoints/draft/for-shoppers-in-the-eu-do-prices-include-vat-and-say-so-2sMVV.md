# For shoppers in the EU, do prices include VAT and say so?

Airtable id: `recMjxXo5y152sMVV`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 4/4 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Pass when**

For an EU visitor, the product price includes VAT and the page says so ("incl. VAT" or local equivalent).

**Fail when**

Prices exclude VAT, or nothing says whether VAT is included.

**Not relevant when**

The store does not sell to consumers in the EU (US-only or B2B stores).

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Show EU prices with VAT included and add "incl. VAT" under the price.

**Impact weight**

3

**Sources**

https://www.legislation.gov.uk/eudr/1998/6/article/2/data.htm?view=plain
