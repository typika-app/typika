+++
id = "error-channel"
title = "The error channel"
file = "src/checkout/place-order.ts"
region = "error-channel"
also = ["src/catalogue/stock.ts"]
+++

An `Effect<A, E>` is a description of work that succeeds with an `A` or fails with an `E`. `placeOrder` now returns
`Effect<OrderId, OutOfStockError | PaymentDeclinedError>`: the second type parameter is the error channel, and it says
what the signature used to hide.

Inside `Effect.gen`, `yield*` runs each step. If `ensureAvailable` fails, the generator stops there: the card is not
charged and the stock is not touched, as with an exception. The difference is in the types. Each `yield*` adds the
errors of its step to the channel, so TypeScript computes the union for you, and the annotation on `Checkout` checks it.

Nothing runs yet. `placeOrder` returns a value that describes the work, and the caller decides when to run it.
