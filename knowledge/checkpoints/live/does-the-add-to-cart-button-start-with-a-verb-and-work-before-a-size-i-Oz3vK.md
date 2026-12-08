# Does the add-to-cart button start with a verb and work before a size is picked?

Airtable id: `recEcmUYxWGuOz3vK`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 20/21 right (95%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: 1/1
- Lab verdict: demote

## Rule

**Scanner question**

Does the main add-to-cart button start with an action verb?

**Pass when**

The main button starts with an action verb and is clickable right away: Add to cart, Add to bag, Buy now, Order, Get yours, Book. On fashion pages the button already reads 'Add to bag' before a size is chosen, and clicking it asks for the size (like Zalando). Urgency words are a bonus.

**Fail when**

The main button has no verb ('Cart', 'Basket', 'In winkelmand', 'Checkout'), is a vague label ('Submit', 'Continue', 'OK'), or reads 'Select a size' / 'Choose an option' and stays disabled until the shopper picks one.

**Not relevant when**

Never.

**Seen in**

Buy box

**Device**

Both

**Page area**

Buy box

**Check method**

AI + measured

**Niches**

All

**Niche notes**

"Select a size" / "Choose an option" is a temporary state before a variant is picked: judge the label after picking.

**Short fix**

Label the button 'Add to cart' (or 'Add to bag') and ask for the size on click instead of disabling it.

## Lessons

- 2026-11-09 · https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips · note: Here it says "Find in store."
