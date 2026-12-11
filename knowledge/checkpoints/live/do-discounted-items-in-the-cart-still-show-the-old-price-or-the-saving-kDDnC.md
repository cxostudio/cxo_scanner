# Do discounted items in the cart still show the old price or the saving?

Airtable id: `recbEhE51TXFkDDnC`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 12/12 right (100%), 0 false fails, 5 unstable, 5 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Do discounted items in the cart show the old price struck through, or the saving?

**Pass when**

A discounted line shows the old price struck through next to the new one, and/or the saving ('-20%' or 'Save €10').

**Fail when**

The product was on sale on the product page, but the cart only shows the new price.

**Not relevant when**

Nothing in the cart is discounted.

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

Show the old price struck through on discounted cart lines, not only on the product page.
