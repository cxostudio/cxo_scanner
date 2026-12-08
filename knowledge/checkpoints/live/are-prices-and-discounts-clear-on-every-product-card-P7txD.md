# Are prices and discounts clear on every product card?

Airtable id: `recY2luewxpvP7txD`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 13/13 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Are prices and discounts clear on every product card?

**Pass when**

Every card shows a readable price in the same position; discounted products show the old price struck through or the saving ('-20%'). Products with variants show 'From €X'.

**Fail when**

Missing prices on some cards, tiny or low-contrast prices, a discount that is not visible on the card, or variant prices shown as a confusing range.

**Not relevant when**

Price on request (B2B, made to order).

**Seen in**

First screen, Page sections

**Device**

Both

**Page area**

Product grid

**Check method**

AI + measured

**Niches**

All

**Short fix**

Show the price on every card in the same spot, with the old price struck through on sale items and 'From €X' for variants.
