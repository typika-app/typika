# Accept a shipping option

Customers will choose how their order travels: `standard`, `express` or `pickup`, the options listed in
`src/shop/shipping-option.ts`. Today the endpoint ignores the field.

A teammate wrote the tests in `tests/shipping-option.test.ts`. An order request must:

- carry a `shipping` field, kept on the `Order` that the shop places;
- get a `400` that mentions `shipping` when the field is missing or is not one of the three options.

Orders that are already valid keep working once they say how they ship. Start with the `Order` type.

Done when all tests pass.
