# Does the page say near the button whether the product is in stock?

Airtable id: `recgHUl9pJxbYCeMT`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 19/19 right (100%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Does the page say near the button whether the product is in stock?

**Pass when**

A stock or availability status in words is shown near the button ('In stock, ships today', 'Low stock', 'Pre-order', 'Disponible sur commande' / 'available to order', ideally with the lead time or delivery date), matching real inventory.

**Fail when**

No stock status near the button, so shoppers do not know if it ships now. Crossed-out sold-out options alone do not count here: they are judged in the sold-out options checkpoint. For made-to-order or made-to-measure products: no production or delivery time near the button.

**Not relevant when**

Made-to-order or made-to-measure products (stock does not apply). The page must then say how long making and delivery take: see Fail when.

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

Show 'In stock, ships today' with a green dot next to the button.

## Lessons

- 2026-11-09 · https://www.esteden.be/products/fermob-archie-chaise-hetre · note: For me, when it says "available on order," it means pass for this checkpoint.
