# Does the checkout speak the shopper's language and currency?

Airtable id: `recnPvrdKQQlw7YxO`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the checkout speak the shopper's language and currency?

**Pass when**

Checkout text, prices and currency match the market the shopper came from (French and € on the French store, Dutch and € on the Dutch one, £ for the UK).

**Fail when**

English checkout on a localized store, a different currency than on the product page, or a mix of languages.

**Not relevant when**

Single-market stores in one language.

**Seen in**

Anywhere

**Device**

Both

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Translate checkout and show local prices and currency for each market you sell to.
