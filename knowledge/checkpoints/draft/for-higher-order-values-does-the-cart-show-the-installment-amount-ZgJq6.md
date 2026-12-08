# For higher order values, does the cart show the installment amount?

Airtable id: `recZKJhZBlRiZgJq6`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 4/6 right (67%), 1 false fails, 2 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: audit

## Rule

**Scanner question**

Are installment payment options displayed with clear terms and monthly costs?

**Pass when**

A pay-later option (Klarna, Alma, Afterpay, Shop Pay Installments) is shown near the total WITH the amount per instalment in figures ('3 x €259.80', '4 interest-free payments of $25').

**Fail when**

The order value is high (around €100 or more) and no instalment option is mentioned, or only 'Pay in 3 or 4 instalments' without the amount per instalment.

**Not relevant when**

Low order values (under about €50).

**Seen in**

Cart

**Device**

Both

**Page area**

Cart drawer

**Check method**

AI on screenshots

**Niches**

Fashion, Home and furniture, Electronics, Sports and outdoor

**Niche notes**

Most useful for furniture, electronics and fashion with higher order values.

**Short fix**

Show the installment amount under the cart total ('or 3 × €33, interest-free').

## Lessons

- 2026-11-09 · https://www.allbirds.com/products/mens-varsity · note: I think here the installments should be more clearly mentioned. I think you mention Shop Pay, but honestly, here on the screenshot, we don't really see much. We see the express payment buttons, but no clear installment payment options.
