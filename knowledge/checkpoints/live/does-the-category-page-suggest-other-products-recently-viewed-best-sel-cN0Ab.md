# Does the category page suggest other products (recently viewed, best-sellers)?

Airtable id: `recDtbSblnoRcN0Ab`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 13/13 right (100%), 0 false fails, 2 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Does the category page suggest other products (recommended, best-sellers, recently viewed)?

**Pass when**

A row of suggested products shows on the page: 'Recommended for you', 'Best-sellers' or 'Recently viewed'.

**Fail when**

No suggestion row at all, while the theme or apps clearly support one.

**Not relevant when**

Small catalogs where the grid already shows everything.

**Seen in**

First screen, Page sections

**Device**

Both

**Page area**

Recommendations

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Our scan arrives with no browsing history, so 'Recently viewed' and personal recommendations may not show. If there is no row, answer 'unknown' (not 'fail') and tell the store owner: 'We could not see recommendations, possibly because they only appear after browsing a few products. Check it yourself in a normal session.'

**Short fix**

Add a 'Recently viewed' row below the grid, and a best-sellers row for first-time visitors.
