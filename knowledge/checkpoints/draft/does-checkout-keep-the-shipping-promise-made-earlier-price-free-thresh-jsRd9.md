# Does checkout keep the shipping promise made earlier (price, free threshold, delivery time)?

Airtable id: `recRdraUHMBfjsRd9`  
Scanner status: Draft  
Free scan: no

## Rule

**Scanner question**

Does checkout keep the shipping promise made earlier (price, free threshold, delivery time)?

**Pass when**

For this order, checkout matches what the store promised earlier. A free-shipping threshold the order does not reach is not broken: charging shipping below the threshold matches the promise ('Free shipping over €70' and a €51 order charged €9.95 is a pass).

**Fail when**

Checkout contradicts the promise for this order: free shipping was promised for an order like this one (no threshold, or the order is above it) but shipping is charged, the price is higher than announced, or the delivery time is slower than announced ('1-2 days' before, '3-5 working days' in checkout).

**Not relevant when**

The store promises nothing about shipping before checkout, or the shipping options could not be shown.

**Seen in**

Anywhere

**Device**

Both

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Make shipping prices, free-shipping thresholds and delivery times in checkout match what the site promises.
