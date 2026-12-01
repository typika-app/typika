# Refuse an address the shop does not ship to

The shop ships to France, Belgium and Germany. Orders to other countries go through today: the customer pays, and
support refunds them by hand a week later.

A teammate wrote the tests in `tests/unshippable-address.test.ts`. An order shipped to a country outside the three must:

- get a `422` response that says `We do not ship to US` (with the country of the order);
- charge nothing and leave the stock as it was.

Orders to the three countries keep working. Start with `src/checkout/place-order.ts`, then follow what the change
breaks.

Done when all tests pass.
