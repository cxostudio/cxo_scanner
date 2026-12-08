# Does each cart line show the right image, name, chosen variant, quantity and price?

Airtable id: `recRxwrYOyCWyTQmv`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 16/16 right (100%), 0 false fails, 0 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does each cart line show the right image, name, chosen variant, quantity and price?

**Pass when**

Each line has a thumbnail matching the chosen variant (blue shirt shows blue), the product name, the chosen options (size, colour), the quantity and the line price. Image and name link to the product.

**Fail when**

No image, an image that does not match the chosen variant, chosen size or colour missing, or no line price.

**Not relevant when**

Never.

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

Show each line's variant image, name, chosen options, quantity and line price.
