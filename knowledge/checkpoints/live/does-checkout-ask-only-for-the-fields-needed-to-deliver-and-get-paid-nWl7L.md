# Does checkout ask only for the fields needed to deliver and get paid?

Airtable id: `recNjpZ73xt0nWl7L`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 1/1 right (100%), 0 false fails, 18 unstable, 18 couldn't check
- Second judge: not run
- Lab verdict: live

## Rule

**Scanner question**

Does the checkout page contain only the minimum necessary input fields?

**Pass when**

Only contact, name, address and payment are required. Company, address line 2 and phone are hidden or optional, and there are no extra questions before payment.

**Fail when**

Company or phone required without a reason, or extra fields (birthday, 'how did you hear about us') before payment.

**Not relevant when**

Never.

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

**Short fix**

Ask only for contact, name, address and payment; hide company, make address line 2 and phone optional.

**Sources**

Baymard on minimizing checkout form fields: https://baymard.com/research-articles/checkout-flow-average-form-fields
