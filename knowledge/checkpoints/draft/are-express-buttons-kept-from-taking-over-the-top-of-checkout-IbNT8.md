# Are express buttons kept from taking over the top of checkout?

Airtable id: `recRM731MOMVIbNT8`  
Scanner status: Draft  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Are express buttons kept from taking over the top of checkout?

**Pass when**

Express buttons (Shop Pay, PayPal, Apple Pay, Google Pay) are only in the payment section, or, if they sit at the top, a row of accepted payment logos right below them shows that cards and local methods work too (like Dore & Rose and Icon).

**Fail when**

Big express buttons are the first thing in checkout with no sign that cards or local methods are accepted, so shoppers without those wallets may think they cannot pay.

**Not relevant when**

No express buttons at all.

**Seen in**

Anywhere

**Device**

Both

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Test moving express buttons out of the top of checkout, or add a row of all accepted payment logos under them.
