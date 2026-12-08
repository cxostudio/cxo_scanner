# Do the delivery options fit the shopper's country (local carriers, pick-up points)?

Airtable id: `rec2Rrbjnb4X1lEVy`  
Scanner status: Live  
Free scan: no

## Accuracy (lab)

- 18/18 right (100%), 0 false fails, 0 unstable, 0 couldn't check
- Second judge: 1/1
- Lab verdict: ready

## Rule

**Scanner question**

Do the delivery options fit the shopper's country (local carriers, pick-up points)?

**Pass when**

The shipping step shows options that match the destination: well-known local carriers and, where common, pick-up points or parcel lockers near the address.

**Fail when**

The same generic option for every country, or no pick-up point option in markets where shoppers expect one.

**Not relevant when**

Stores that ship to one country with a single carrier that covers it well.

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

Netherlands and Belgium: PostNL / bpost pick-up points. France: Mondial Relay, Colissimo relay. Germany: DHL Packstation. Bulky goods: home delivery with a time slot.

**Short fix**

Offer pick-up point or locker delivery with well-known local carriers in your main markets.
