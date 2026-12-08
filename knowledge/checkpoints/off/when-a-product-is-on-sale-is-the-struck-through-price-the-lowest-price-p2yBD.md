# When a product is on sale, is the struck-through price the lowest price of the last 30 days?

Airtable id: `rec5ZghS6R7xp2yBD`  
Scanner status: Off  
Free scan: no

## Rule

**Pass when**

For products on sale, the struck-through price and the percentage off are based on the lowest price of the previous 30 days.

**Fail when**

The struck-through price is higher than the lowest price the store charged in the previous 30 days.

**Not relevant when**

No product is on sale, or the store does not sell to consumers in the EU.

**Device**

Both

**Page area**

Buy box

**Check method**

Manual (audit only)

**Niches**

All

**Short fix**

Set compare-at prices to the lowest price of the last 30 days.

**Impact weight**

2

**Sources**

https://globallitigationnews.bakermckenzie.com/2024/10/15/european-union-the-cjeu-confirms-that-a-price-reduction-must-be-calculated-based-on-the-lowest-price-in-the-last-30-days/
