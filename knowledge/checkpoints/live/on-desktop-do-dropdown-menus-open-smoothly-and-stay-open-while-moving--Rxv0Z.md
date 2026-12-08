# On desktop, do dropdown menus open smoothly and stay open while moving to a subcategory?

Airtable id: `recLehZKzun1Rxv0Z`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 4/4 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

On desktop, do dropdown menus open reliably and stay open while moving to a subcategory?

**Pass when**

On desktop, dropdowns or mega menus open on hover or click, stay open while the mouse moves into them, show at most two levels, and include images or 'Shop all' for the main categories.

**Fail when**

Menus that close when moving the mouse diagonally, open with a delay, go three or more levels deep, or overflow the screen.

**Not relevant when**

The header has no dropdowns.

**Seen in**

Header, Menu

**Device**

Desktop only

**Page area**

Header

**Check method**

Measured

**Niches**

All

**Short fix**

Add a short open delay (300 to 500 ms) and a wide hover area to dropdowns, and keep them to two levels.
