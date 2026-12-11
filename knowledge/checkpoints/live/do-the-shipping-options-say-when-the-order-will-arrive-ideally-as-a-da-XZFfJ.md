# Do the shipping options say when the order will arrive, ideally as a date?

Airtable id: `recPTnGuIxQCXZFfJ`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 16 unstable, 16 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Do the shipping options say when the order will arrive, ideally as a date?

**Pass when**

Each shipping option shows when it arrives. Best: a date or date range written out ('Arrives Thu 20 Nov', 'Delivered 20 to 21 Nov'). Acceptable: working days ('1 to 2 working days'). Bonus: an honest dispatch cutoff ('Order before 3 pm, ships today').

**Fail when**

Shipping options show a name and price only ('Standard - €4.95'), or vague wording ('Fast shipping').

**Not relevant when**

No shipping option is shown: no rates for the test address, or a message that shipping is not available ('L’expédition n’est pas disponible'). Then this cannot be judged.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Checkout form

**Check method**

AI on screenshots

**Niches**

All

**Niche notes**

Q4: show the last order date for delivery before Christmas.

**Short fix**

Show an arrival date or range on each shipping option ('Arrives Thu 14 to Fri 15 Nov').
