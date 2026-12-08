# Do all gallery images have the same proportions (all square, or all portrait)?

Airtable id: `recYRJzuWC8lHXc40`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 48/51 right (94%), 3 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Do all gallery images have the same proportions (all square, or all portrait)?

**Pass when**

Every gallery image has the same proportions, so the gallery keeps its height when swiping.

**Fail when**

Gallery images have different proportions (some square, some portrait or landscape).

**Not relevant when**

Only one image.

**Seen in**

Gallery

**Device**

Both

**Page area**

Gallery

**Check method**

AI on screenshots

**Niches**

All

**Code check**

Measured: the scanner reads the frames the gallery shows on the page (themes crop every photo to one shape). Same shape within 3% = pass, otherwise fail. When the gallery cannot be read, the image files' proportions, then the AI.

**Short fix**

Export all gallery images at one ratio (e.g. 4:5 for fashion, 1:1 for packshots).

## Lessons

- 2026-11-09 · https://www.allbirds.com/products/mens-varsity · note: From what I'm seeing, at least on the mobile screen, the gallery images seem to all have the same dimension.
- 2026-11-09 · https://www.graza.co/products/sizzle-drizzle-combo-pack · note: I do only see square images.
- 2026-11-09 · https://www.drinkolipop.com/products/pomegranate-sparkle · note: I see only square images in the gallery images !
- 2026-11-09 · https://martinecosmetics.com/products/brow-bitch-americano · note: I've tested the brow bitch product here in the screenshot, sliding through the gallery images and didnt have a gallery jump in height
