# Are express payment buttons or payment logos shown in the cart?

Airtable id: `recA6jcYW44Wz72CR`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 42 unstable, 43 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Are express payment buttons or payment logos shown in the cart?

**Pass when**

Express checkout buttons (Shop Pay, Apple Pay, Google Pay, PayPal) or logos of the accepted payment methods, including local ones, next to the checkout button in the cart the shopper actually uses: the cart drawer when the store opens one after adding to cart, otherwise the cart page.

**Fail when**

No payment buttons or logos next to the checkout button in that cart. When the store has a cart drawer, only the drawer counts, not the cart page. Payment logos in the site footer do not count, and neither does a pay-later message on its own.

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

Netherlands: iDEAL. Belgium: Bancontact. Germany: PayPal and Klarna. US: Shop Pay, Apple Pay.

**Short fix**

Show express payment buttons or payment logos (including your main local method) near the checkout button.
