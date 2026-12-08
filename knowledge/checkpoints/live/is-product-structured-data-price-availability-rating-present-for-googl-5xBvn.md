# Is Product structured data (price, availability, rating) present for Google?

Airtable id: `rec4LzeEPZLP5xBvn`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 34/34 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Is Product structured data (price, availability, rating) present for Google?

**Pass when**

Product schema with price, availability and, when reviews exist, aggregate rating.

**Fail when**

No Product schema, or price or availability missing.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Technical

**Check method**

Measured

**Niches**

All

**Short fix**

Output Product structured data with price, availability and rating, and test it in Google's Rich Results Test.
