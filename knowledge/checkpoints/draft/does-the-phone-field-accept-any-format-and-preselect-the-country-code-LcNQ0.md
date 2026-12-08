# Does the phone field accept any format and preselect the country code?

Airtable id: `rec6Hl3uJbvxLcNQ0`  
Scanner status: Draft  
Free scan: no

## Rule

**Scanner question**

Does the phone field accept any format and preselect the country code?

**Pass when**

The country code follows the shipping country, and numbers are accepted with or without spaces and leading zero.

**Fail when**

A valid number is rejected because of spaces or the leading zero, or the shopper must pick the country code from a long list.

**Not relevant when**

The checkout does not ask for a phone number.

**Seen in**

Anywhere

**Device**

Both

**Page area**

Checkout form

**Check method**

Manual (audit only)

**Niches**

All

**Short fix**

Accept any phone format and default the country code to the shipping country.
