# Does the payment step offer the main local payment methods for the store's markets?

Airtable id: `recEnzmVDpfOWLHX1`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 2/2 right (100%), 0 false fails, 17 unstable, 17 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the payment step offer the main local payment methods for the store's markets?

**Pass when**

The payment section lists cards plus the main local method for the shopper's country (iDEAL/Wero in NL, Bancontact in BE, Cartes Bancaires in FR, Klarna or PayPal in DE) and at least one wallet (PayPal, Apple Pay, Google Pay or Shop Pay).

**Fail when**

Card only, or the main local method for the checkout's country is missing (e.g. no iDEAL for a Dutch shopper, no Bancontact for a Belgian one).

**Not relevant when**

The payment section is not visible on the captured step (three-page checkout).

**Seen in**

Anywhere

**Device**

Both

**Page area**

Checkout form

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Netherlands: iDEAL. Belgium: Bancontact. Germany: PayPal, Klarna (invoice). France: Cartes Bancaires. US: Shop Pay, Apple Pay. Higher order values: a pay-later option.

**Short fix**

Offer the main local payment method for each market, plus cards and at least one wallet.
