# Typed errors with Effect: placing an order

When a customer places an order, the checkout checks the stock, charges the card and takes the units. This template
shows typed errors with [Effect](https://effect.website): a missing product and a declined card are values in the type
of `placeOrder`, `Effect<OrderId, OutOfStockError | PaymentDeclinedError>`, and the checkout handler answers each one
by its tag. If a failure has no answer, the code does not compile.

Compare it with its base, `effect-typed-errors-base-ts`, where the same failures are thrown exceptions.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # places three orders: one confirmed, one out of stock, one declined
npm test
```

## What to look at

- `src/checkout/checkout-errors.ts`: one `Data.TaggedError` per failure.
- `src/checkout/place-order.ts`: the failures in the type of `placeOrder`.
- `src/checkout/checkout-handler.ts`: `Effect.catchTags` answers each failure, and the type of `answer` says none is
  left.
