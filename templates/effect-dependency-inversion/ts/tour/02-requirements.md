+++
id = "requirements"
title = "What a function needs, in its type"
file = "src/checkout/checkout-service.ts"
region = "requirements"
+++

In the base, `CheckoutService` received both dependencies in its constructor. To look an order up, a test had to build
the whole service, notifier included, even though `findOrder` never notifies anyone.

Here, the checkout is two functions, and each one says what it needs. An `Effect<A, E, R>` has a third type parameter:
the requirements. `placeOrder` returns `Effect<OrderId, never, OrderRepository | Notifier>`; `findOrder` only needs
`OrderRepository`.

Inside `Effect.gen`, `yield* OrderRepository` asks for the service, and its use adds it to the requirements. Nothing is
passed by hand: if a function calls `placeOrder`, its own type requires the same two services, all the way up to the
place that provides them.
