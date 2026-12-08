# Does search find products by category words ("sheets", "case"), not only by exact product names?

Airtable id: `recgzCeCt88qIsOG2`  
Scanner status: Draft  
Free scan: no

## Rule

**Pass when**

A search for a category word taken from the store's own menu returns products from that category first.

**Fail when**

A search for a category word from the menu returns nothing, or mostly unrelated products.

**Not relevant when**

The store sells fewer than 20 products, or has no search at all.

**Device**

Both

**Page area**

Page-wide

**Check method**

AI + measured

**Niches**

All

**Niche notes**

Close to the existing typo and synonym checkpoint, but different: that one tests misspellings, this one tests plain category words.

**Short fix**

Make sure a search for each main category word returns the products in that category.

**Impact weight**

4
