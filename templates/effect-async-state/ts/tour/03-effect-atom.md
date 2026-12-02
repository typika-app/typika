+++
id = "effect-atom"
title = "An atom built from an Effect"
file = "src/order/order-status.ts"
region = "effect-atom"
also = ["src/order/fetch-order.ts"]
+++

`fetchOrder` describes the request: it calls the API and turns its answer into an `Order` or one of two typed errors,
`OrderNotFoundError` and `ShopUnavailableError`. Its type says all of it:
`Effect<Order, OrderNotFoundError | ShopUnavailableError>`.

`Atom.make` takes that `Effect` as it is. When the registry first reads the atom, it runs the `Effect`, and the value of
the atom follows the run: first `Initial`, then `Success` with the order or `Failure` with the error. The atom carries
the type of the errors along, so the page knows which ones it must show.
