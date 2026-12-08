# On mobile, does the header stay out of the way while scrolling but come back when needed?

Airtable id: `recioIHrJVb0beqd7`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 14/14 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

On mobile, does the header stay out of the way while scrolling but come back when needed?

**Pass when**

On mobile the header hides when scrolling down and reappears when scrolling up, or stays as a slim bar (under about 60 px).

**Fail when**

A tall sticky header that permanently covers a big part of the screen, or no way back to navigation without scrolling to the top.

**Not relevant when**

Never.

**Seen in**

Header, Menu

**Device**

Mobile only

**Page area**

Header

**Check method**

Measured

**Niches**

All

**Short fix**

Hide the header when scrolling down and show it again when scrolling up, or keep it slim (under 60 px).
