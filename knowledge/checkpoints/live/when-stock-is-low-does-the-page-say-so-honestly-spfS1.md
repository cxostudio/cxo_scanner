# When stock is low, does the page say so honestly?

Airtable id: `recW6Px6hMFmspfS1`  
Scanner status: Live  
Free scan: yes

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 16 unstable, 16 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

When stock is low, does the page say so honestly?

**Pass when**

Low stock is shown near the button ('Only 3 left in M') when it is true, ideally per size or variant.

**Fail when**

Only fake scarcity fails: 'Only 3 left' on every product or every size, or a number that never changes.

**Not relevant when**

No low-stock message on the page. Not showing scarcity is not a fail, and sold-out (crossed-out) sizes are not a low-stock message.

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

Most credible for limited drops, small-batch and fashion sizes.

**Short fix**

Show low stock only below a real threshold (e.g. 5 units), per variant, from your inventory.
