+++
id = "decode"
title = "Parsing at the boundary"
file = "src/checkout/order-request.ts"
region = "decode"
also = ["src/checkout/order-endpoint.ts"]
+++

`Schema.decodeUnknownEffect(OrderSchema)` takes an `unknown` and returns an `Effect<Order, SchemaError>`. It either
yields an `Order` or fails with a `SchemaError`: there is no third outcome where the value is checked but still
`unknown`. That is parsing: the result has a better type than the input.

With `errors: 'all'`, decoding goes on after the first problem and collects every one. `problemsOf` turns the issue
tree into lines, with the path of each problem joined by dots.

In `order-endpoint.ts`, the `SchemaError` sits in the error channel like any typed error, and `Effect.catchTag` turns
it into a `400`. Past this point, the rest of the shop only ever sees an `Order`: the checks happen once, at the edge,
and nothing downstream checks again.
