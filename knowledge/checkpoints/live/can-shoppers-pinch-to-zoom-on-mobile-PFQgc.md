# Can shoppers pinch to zoom on mobile?

Airtable id: `recmfE93txjDPFQgc`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 11/11 right (100%), 0 false fails, 2 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: testing

## Rule

**Scanner question**

Are touch gestures like pinch-to-zoom or swipe properly supported and not blocked on mobile?

**Pass when**

Pinch-to-zoom works (the viewport does not block zooming).

**Fail when**

The viewport blocks zoom (user-scalable=no or maximum-scale=1).

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Mobile only

**Page area**

Technical

**Check method**

Measured

**Niches**

All

**Short fix**

Remove the settings that block zooming (user-scalable=no, maximum-scale=1).
