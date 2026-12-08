# On higher-priced products, is paying in installments shown near the price?

Airtable id: `recFZamcrQRJpUsaE`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 28/31 right (90%), 2 false fails, 10 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Is there an option for installment payments shown near the CTA, especially for higher-priced products?

**Pass when**

A pay-later message with the amount per payment sits next to the price: 'or 3 x €33 with Klarna', '4 interest-free payments of $25 with Shop Pay'.

**Fail when**

A product of about €75 or more with no amount per payment next to the price. A Klarna, PayPal, Alma or Afterpay logo, or 'Pay later available', without the amount per payment counts as missing.

**Not relevant when**

Products under about €75 (or the same in another currency).

**Seen in**

Buy box

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

Fashion, Home and furniture, Electronics, Sports and outdoor

**Short fix**

Show the installment amount under the price ('or 3 × €33, interest-free').
