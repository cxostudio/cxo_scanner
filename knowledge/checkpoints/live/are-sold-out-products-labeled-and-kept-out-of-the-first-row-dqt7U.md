# Are sold-out products labeled and kept out of the first row?

Airtable id: `recbh9OAh8JWdqt7U`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 12 unstable, 12 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Are sold-out products clearly marked and kept out of the first rows of the grid?

**Pass when**

Every sold-out product carries a clear 'Sold out' label on its card, and none is among the products visible on the first screen (the first row). Sold-out products in the second, third or a later row pass, as long as they are labelled; the end of the list is ideal. Hiding sold-out products also passes.

**Fail when**

A sold-out product among the products visible on the first screen (the first row), even when labelled. Also fail when a sold-out product has no label on its card.

**Not relevant when**

No sold-out product on the page.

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

**Code check**

Measured: when 2 or more of the first 4 product cards are marked sold out, the answer is fail.

**Short fix**

Push sold-out products to the end of the grid and label each one 'Sold out'.

## Lessons

- 2026-11-09 · https://kyliejennercosmetics.eu/collections/best-sellers · note: Okay, we do have a checkpoint that is checking if, out of stock products aren't too much in the spotlight. That's good.
- 2026-11-09 · https://martinecosmetics.com/collections/bestsellers · note: Those products are sold out, and they're not in the primary view. They are clearly marked as out of stock, so I think it should be "pass"
