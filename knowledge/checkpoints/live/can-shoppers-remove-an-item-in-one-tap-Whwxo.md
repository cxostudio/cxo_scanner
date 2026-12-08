# Can shoppers remove an item in one tap?

Airtable id: `recLgC99p0rWWhwxo`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 16/16 right (100%), 0 false fails, 0 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Can users remove items easily from the cart?

**Pass when**

Each line has a visible remove control (bin icon or 'Remove'), easy to tap on mobile, and the total updates without a page reload.

**Fail when**

The only way to remove is setting the quantity to 0, or the control is tiny or hidden.

**Not relevant when**

Never.

**Seen in**

Cart

**Device**

Both

**Page area**

Cart drawer

**Check method**

AI + measured

**Niches**

All

**Short fix**

Add a clear bin icon or 'Remove' link to each cart line, at least 44 px tall on mobile.
