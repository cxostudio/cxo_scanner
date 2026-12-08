# Do links and ads point straight to the final URL, without redirect chains?

Airtable id: `reciIqr6dppb76SqL`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 11/11 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: not run
- Lab verdict: ready

## Rule

**Scanner question**

Are unnecessary redirects minimized?

**Pass when**

Internal links and ads point straight to the final URL, with no redirect chains.

**Fail when**

Chains of two or more redirects on common paths (e.g. http > www > https > /en).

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

Update menu links and ad URLs to the final address so no redirect is needed.
