# Does the homepage show products with prices in the first three screens?

Airtable id: `recspAXgCOM7wTkLm`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 15/15 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the homepage show products with prices, so shoppers can start shopping without the menu?

**Pass when**

At least one product row (best-sellers, new in, on sale) with image, name and price, linking to product pages, within the first three screens on mobile.

**Fail when**

No products on the homepage, products without prices, or the first product row only appears near the footer.

**Not relevant when**

Single-product stores where the hero already sells the one product.

**Seen in**

Page sections

**Device**

Both

**Page area**

Product grid

**Check method**

AI on screenshots

**Niches**

All

**Code check**

Category tiles: a pass that cites category or collection tiles without any price becomes a fail.

**Short fix**

Add a best-sellers row with images, names and prices high on the homepage.

**Sources**

Baymard homepage benchmark: https://baymard.com/homepage-and-category-usability/benchmark/page-types/homepage

## Lessons

- 2026-11-09 · https://drinkolipop.com/ · note: Here, we do see products, but we do not see the price. We see products linked to product pages with product images, names, and everything, but we don't just see the price. I'm not sure exactly, but I would say pass.
- 2026-11-08 · https://www.tiptoe.fr/fr-fr · note: The homepage shows images of product categories/collections without showing direct products with prices. So they can start browsing, yes but these are not directly linked to products with prices.
