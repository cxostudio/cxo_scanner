# Does checkout offer pay-later or installments, and say so?

Airtable id: `rec5rDNga182O6PBy`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the checkout offer pay-later or instalments, and say so?

**Pass when**

A pay-later or installment method (Klarna, Afterpay/Clearpay, Alma, PayPal Pay in 3) is in the payment section, ideally with the installment amount shown ('3 × €25.50, interest-free').

**Fail when**

No pay-later option on orders where it matters (above about €50), or it is buried under 'Additional payment methods' without a name.

**Not relevant when**

Low order values (under about €30), or markets where pay-later is not available.

**Seen in**

Anywhere

**Device**

Both

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Offer a pay-later or installment method and show the amount ('3 × €25.50, interest-free').
