# Do color or style variants show as images or named swatches?

Airtable id: `recnbgJzDarhgi4RH`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 17/19 right (89%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: demote

## Rule

**Scanner question**

Do colour or style variants show as image thumbnails or clear swatches?

**Pass when**

Variants that look different (colour, pattern, material, bottle or packaging type) show as small product images or accurate colour swatches. A colour dot counts as a swatch when the colour name is shown with it ('Couleur : Noir graphite') or on hover.

**Fail when**

Visual variants only as a text dropdown or plain text buttons, colour dots with no colour name anywhere, or hidden in a dropdown that shows only the selected variant's image (e.g. flavours with different can designs).

**Not relevant when**

A single version, or variants that do not look different (sizes, scents, flavours in identical packaging). A page is not 'single version' when it lets the shopper switch to other flavours or colours in different packaging, even through a dropdown or links to sibling products.

**Seen in**

Buy box

**Device**

Both

**Page area**

Buy box

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Whether they tested it cannot be seen from the page: the rewrite judges what is shown. Fashion and home decor: image thumbnails preferred for patterns.

**Code check**

Measured: when Shopify lists only size-type options (size, length, pack), there is no colour to show, so the answer is not relevant.

**Short fix**

Show color and style variants as small product images or color swatches with the color name.

## Lessons

- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: So once again, if you just have to judge based on the image here in the lab, then I would agree with you and say "not relevant." But if I open the website and check again (because I found that weird), then I will actually see the product variants. There are actually color swatches indeed, and sizes as well. For that reason, I would say pass.
- 2026-11-09 · https://martinecosmetics.com/products/brow-bitch-americano · note: Again, they have a lot of color variants - so i think its it shouldnt be "not relevant" but "Pass"
- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: So once again, if you just have to judge based on the image here in the lab, then I would agree with you and say "not relevant." But if I open the website and check again (because I found that weird), then I will actually see the product variants. There are actually color swatches indeed, and sizes as well. For that reason, I would say pass.
- 2026-11-09 · https://gigi-store.be/products/ceinture-azure · note: I believe that the answer should be yes because, here, the size swatch variants should be a text button, or do you have something else in mind? It's not possible to show image thumbnails in here or a color swatch, right? Maybe we should rewrite this checkpoint because, to me, it doesn't make any sense. How do you see a size area being selected? A text button is actually quite commonly used.
- 2026-11-08 · https://www.tiptoe.fr/fr-fr/products/table-a-manger-rectangulaire-new-modern-noyer-eco-certifie · note: Okay, for me, this is a color variant shown in a color swatch. I think this is enough, so I don't agree with the scanner in here. I would say it's passed.
