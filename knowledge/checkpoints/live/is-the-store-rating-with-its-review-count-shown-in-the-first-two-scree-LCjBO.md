# Is the store rating with its review count shown in the first two screens?

Airtable id: `reccIylOl4dPLCjBO`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 15/15 right (100%), 0 false fails, 1 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Is an overall store rating with review count shown in the first two screens?

**Pass when**

An overall store rating with its source or review count is visible in the first two screens: '4.8 from 2,300 reviews', 'Trustpilot 4.7, Excellent', '17,000 5-star reviews'.

**Fail when**

No overall rating, or stars shown without a review count or a rating source ('Loved by 14 million fans ★★★★★' is a marketing claim, not a rating), or testimonials without a rating, or the badge only in the footer. Star ratings on individual product cards are product ratings, not the store's rating: they do not count.

**Not relevant when**

Never: a new store can show its reviews-app total.

**Seen in**

Buy box, Gallery, Page sections

**Device**

Both

**Page area**

Reviews and social proof

**Check method**

AI on screenshots

**Niches**

All

**Short fix**

Show '4.8 from 2,300 reviews' with stars in the hero or the benefit bar.

## Lessons

- 2026-11-09 · https://www.photowall.com/us · note: It should be failed because the reviews are not shown anywhere on the homepage on mobile, but on desktops, it's there. I think it's correct. It's in the header. It's correct.
