# Parse, don't validate base: checking an order by hand

The starting point of `effect-parse-dont-validate-ts`. The shop receives orders as JSON. `parseOrderRequest` checks
the body field by field with `typeof` and regular expressions, then casts it to an `Order`, and the endpoint answers
`400` with the first check that failed.

The code works and its tests pass, but the checks and the `Order` type are written apart: nothing makes them agree.
Open `effect-parse-dont-validate-ts` to see the same endpoint with a schema, or start the `accept-shipping-option`
exercise there to feel the difference.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start
npm test
```
