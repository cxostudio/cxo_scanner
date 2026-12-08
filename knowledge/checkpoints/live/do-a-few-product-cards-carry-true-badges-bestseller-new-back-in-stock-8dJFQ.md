# Do a few product cards carry true badges ('Bestseller', 'New', 'Back in stock')?

Airtable id: `recg02Mog2Ho8dJFQ`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 13/13 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Do some product cards carry merchandising badges ('Bestseller', 'New', 'Back in stock', 'Limited')?

**Pass when**

A minority of cards (roughly under a third) carry a short, true merchandising badge (Bestseller, New, Back in stock, Limited edition) in one consistent style.

**Fail when**

No merchandising badges. Discount badges ('SAVE 32%', '-20%') do not count: discounts are judged in their own checkpoint. Also fail: a badge on almost every card, or stock and urgency badges that are always on.

**Not relevant when**

Never.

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

**Code check**

Discount only: a pass based only on discount badges ('-30%'), with no Bestseller / New / Back in stock / Limited badge, becomes a fail.

**Short fix**

Badge your top 3 to 5 best-sellers and new arrivals only; remove badges that are on everything.

## Lessons

- 2026-11-09 · https://doreandrose.com/collections/aeris-cooling-collection · note: I agree with you. The product cards indeed display discount badges. However, I think this is not about showing discount badges. It's about showing product badges like limited stock, bestseller, and new, not about showing a discount. I think we should maybe tweak this checkpoint a little bit.
- 2026-11-09 · https://www.esteden.be/collections/interieur-assises · note: For me here, I don't see any badge: bestseller, new, or anything like that. Again, this shouldn't be a discount badge in this checkpoint, in my opinion, but it should be badges for the product to stand out a little bit.
- 2026-11-09 · https://gigi-store.be/collections/colliers · note: I think discount badges are something different. Here, you really want to show bestseller, new, and limited stock badges. Discount badges are a different conversation, in my opinion. For those reasons, it should fail here and not pass.
