# On mobile, does the checkout button stay visible while scrolling the cart?

Airtable id: `recpH3iBChfoPDvl4`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 13/15 right (87%), 2 false fails, 0 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Is the checkout button sticky and always visible when scrolling through the page?

**Pass when**

On mobile, the checkout button (with the total) stays visible while scrolling through the cart, or the whole cart fits on one screen. A drawer with a fixed footer passes.

**Fail when**

On a long cart the button is only at the very bottom, so shoppers must scroll past every item and upsell to find it.

**Not relevant when**

Never.

**Seen in**

Cart

**Device**

Mobile only

**Page area**

Cart drawer

**Check method**

AI + measured

**Niches**

All

**Short fix**

Pin the total and checkout button to the bottom of the cart on mobile.
