# Parse, don't validate with Effect: receiving an order

The shop receives orders as JSON. This template decodes them with an [Effect](https://effect.website) `Schema` at the
boundary: the schema describes the order, its decoding turns a price written `"12.50"` into `Money` in cents, and the
`Order` type comes from the schema. A body that does not fit gets a `400` that lists every problem with its path.

Compare it with its base, `effect-parse-dont-validate-base-ts`, where the same body is checked by hand and cast.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # posts two orders: one placed, one refused with four problems
npm test
```

## What to look at

- `src/shop/order.ts`: the schema of an order, and the types derived from it.
- `src/shop/money.ts`: `PriceSchema`, which decodes a price into cents.
- `src/checkout/order-request.ts`: the decoding, and the path of each problem.
- `src/checkout/order-endpoint.ts`: a `SchemaError` becomes a `400`.
