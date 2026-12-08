# Does the cart say when the order will arrive?

Airtable id: `reci9hhAXtSOwNwls`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 16/16 right (100%), 0 false fails, 0 unstable, 1 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the cart say when the order will arrive?

**Pass when**

The cart shows a delivery estimate ('Delivered Thu 6 Nov', '1 to 2 working days'), also when it sits on the product line ('En stock - Livraison sous 5 à 10 jours'). Ideally with an honest dispatch cutoff ('Order within 3 h for same-day dispatch').

**Fail when**

No delivery timing anywhere in the cart.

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

**Niche notes**

Q4: show the last order date for delivery before Christmas. Made-to-order products: show the production time.

**Short fix**

Add an estimated delivery date to the cart, with a same-day dispatch cutoff if you have one.

## Lessons

- 2026-11-08 · https://www.tiptoe.fr/fr-fr/products/table-a-manger-rectangulaire-new-modern-noyer-eco-certifie · note: On the item itself, it says "en stock, livraison sous 50 jours", so I believe this is information about when the order will arrive, right? Maybe it's enough. What do you think? For that reason, I would say the scanner is wrong. It should have been "pass".
