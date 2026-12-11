# Is the free shipping threshold shown near the price or button?

Airtable id: `recDkT1jqcBJworBQ`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Is the free shipping threshold (if applicable) highlighted near the main CTA?

**Pass when**

The threshold amount ("Free shipping over €50") is shown near the price or button, or free shipping applies to every order and that is stated there.

**Fail when**

A threshold exists (announcement bar, cart, policy) but is not shown near the button, or shipping is not mentioned at all near the button.

**Not relevant when**

Free shipping is not offered at all and never will be (then the shipping cost should be shown instead).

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

**Short fix**

Add 'Free shipping over €X' next to the price or under the button.

## Lessons

- 2026-11-09 · https://www.esteden.be/products/fermob-archie-chaise-hetre · note: I think in this case, Esteden means premium because they just want to make it stand alone, but they only have one type of shipping, which is premium. So, for that reason, for me, it should be a pass.
- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: If you open the Shipping and Returns tab, then you will also see the free shipping threshold there, I believe.
- 2026-11-09 · https://www.graza.co/products/hot-n-sweet-olive-oil-potato-chips · note: Once again, this is a product that doesn't seem to be shipped, so yeah, not relevant.
- 2026-11-09 · https://www.graza.co/products/sizzle-drizzle-combo-pack · note: shipping is in the qty selector if you pick 2 sets
- 2026-11-09 · https://icon-amsterdam.com/products/the-2-in-1-jacket · note: If you open the Shipping and Returns tab, then you will also see the free shipping threshold there, I believe.
