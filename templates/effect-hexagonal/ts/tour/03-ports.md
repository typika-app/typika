+++
id = "ports"
title = "Ports as services"
file = "src/orders/ports.ts"
region = "ports"
also = ["src/orders/order-service.ts"]
+++

Each driven port is a `Context.Service`: a key, and the shape of what the core needs. `PaymentGateway.charge` takes
`Money` and can fail with `PaymentDeclinedError`; `Notifier.notify` takes an `OrderNotification`. The ports speak the
domain's language, as in `hexagonal-ts`.

Open `order-service.ts`. The use cases are functions, not methods of a class. `placeOrder` asks for the ports it uses
with `yield*`, and its type lists them: `Effect<Order, InvalidOrderError, OrderRepository | ShopClock |
OrderEventPublisher | Notifier>`. `findOrder` only needs `OrderRepository`, and its type says so.

There is no `OrderUseCases` interface and no constructor to fill. The driving side calls these functions; what they
need travels in their types until someone provides it.
