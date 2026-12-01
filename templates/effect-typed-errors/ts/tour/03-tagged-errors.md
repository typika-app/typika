+++
id = "tagged-errors"
title = "Failures as values"
file = "src/checkout/checkout-errors.ts"
region = "tagged-errors"
+++

Each failure is now a class built with `Data.TaggedError`. The string you pass, `'OutOfStockError'`, becomes its
`_tag` field, and the type parameter lists the data it carries: the `sku` that is missing, the `email` of the declined
card.

The tag is what makes the errors easy to tell apart. A union `OutOfStockError | PaymentDeclinedError` is a
discriminated union, like any other in TypeScript: code can switch on `_tag` and know which fields it has.

`Stock` and `PaymentGateway` no longer throw these errors: they return them. `ensureAvailable` returns
`Effect.fail(new OutOfStockError({ sku }))`, or `Effect.void` when everything is there. The failure is a value that
travels back to the caller, not a jump that skips it.
