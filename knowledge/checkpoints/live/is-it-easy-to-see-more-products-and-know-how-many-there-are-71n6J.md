# Is it easy to see more products and know how many there are?

Airtable id: `rec0rhTRiySS71n6J`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 12 unstable, 12 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Is it easy to see more products and know how many there are?

**Pass when**

The number of products is shown ('124 products'), and more products load with a 'Load more' button or clear numbered pages with large tap targets on mobile. Infinite scroll passes only if the footer stays reachable.

**Fail when**

No product count, tiny page numbers on mobile, or infinite scroll that never lets you reach the footer.

**Not relevant when**

The category fits on one page.

**Seen in**

First screen, Page sections

**Device**

Both

**Page area**

Product grid

**Check method**

AI + measured

**Niches**

All

**Short fix**

Show the product count above the grid and use a 'Load more' button with 'Showing 24 of 124'.

**Sources**

Baymard research on pagination, load more and infinite scroll (Smashing Magazine): https://www.smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons/
