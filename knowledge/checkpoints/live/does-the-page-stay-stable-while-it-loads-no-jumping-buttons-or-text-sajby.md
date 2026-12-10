# Does the page stay stable while it loads (no jumping buttons or text)?

Airtable id: `recouiE072opsajby`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 11/11 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Does the page stay stable while it loads (no jumping buttons or text)?

**Pass when**

Cumulative Layout Shift under 0.1 in our test.

**Fail when**

Cumulative Layout Shift over 0.25: buttons and text move while the page loads, causing misclicks.

**Not relevant when**

Never.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Technical

**Check method**

Measured

**Niches**

All

**Short fix**

Reserve space for images, banners and app widgets so nothing pushes the page down while it loads.
