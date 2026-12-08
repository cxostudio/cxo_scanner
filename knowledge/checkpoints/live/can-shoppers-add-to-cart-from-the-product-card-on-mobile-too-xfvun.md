# Can shoppers add to cart from the product card, on mobile too?

Airtable id: `recUh4cUJHiSxfvun`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 11/13 right (85%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Can shoppers add to cart straight from the product card?

**Pass when**

Cards have a quick-add button (with a size or variant picker when needed) that is visible on mobile without hovering, or a quick view that lets you pick options and add.

**Fail when**

No way to add from the grid on mobile, or quick add only on desktop (hover or icon) with nothing on mobile. A '+1' next to colour dots means more variants, not an add button.

**Not relevant when**

Products that need configuration or careful choice (made to measure, furniture with many options, high-ticket electronics).

**Seen in**

First screen, Page sections

**Device**

Both

**Page area**

Product grid

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Strongest for repeat purchases (food, beauty, supplements, pet supplies). Fashion: quick add with a size picker.

**Code check**

Variant count: a pass that cites a '+1' (more colours) as the add button becomes a fail.

**Short fix**

Add a quick-add button on product cards, visible on mobile without hovering.

## Lessons

- 2026-11-09 · https://doreandrose.com/collections/aeris-cooling-collection · note: The +1 button that you are referring to in the explanation and from the scanner that says why it has passed this checkpoint is actually +1 for the variant. There is actually no way to quickly add to cart here from the collection page directly, so I would say "fail" for me
