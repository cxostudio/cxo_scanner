# When a product or size is sold out, can the shopper ask to be notified?

Airtable id: `recGbDdjsN1u8pusF`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 16 unstable, 16 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Can customers sign up for restock alerts when a product is out of stock?

**Pass when**

A sold-out product or size offers 'Notify me when back in stock' with an email field.

**Fail when**

A sold-out product or size is a dead end.

**Not relevant when**

The product and all its sizes are in stock (most scans), or they can still be ordered even when a variant is labelled sold out: made to order or 'Disponible sur commande' with a lead time is not a dead end. Sold-out products elsewhere on the page (recommendations, cross-sells) do not count: only this product's own options.

**Seen in**

Buy box

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Replace the disabled button on sold-out products and sizes with 'Notify me when it's back' and an email field.

## Lessons

- 2026-11-09 · https://www.esteden.be/products/fermob-archie-chaise-hetre · note: All of these products are available for delivery. Maybe they are marked as sold out for you, but you can buy them, actually. Maybe it's a different type of niche for furniture, where they don't have the product in stock, but it's available on order only. To be fair, here the product is not out of stock. They can just place the order. So for be its not relevant. What do you think ?
- 2026-11-09 · https://www.allbirds.com/products/mens-varsity · note: I do not agree. If you now select an out-of-stock variant (for example, size), then it will actually tell you it is out of stock, and it will say "Notify me" on the button. You can actually sign up for restock alerts, but this needs to be done by selecting an out-of-stock variant.
