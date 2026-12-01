+++
id = "layers"
title = "Layers build the implementations"
file = "src/infrastructure/in-memory-order-store.ts"
region = "layers"
also = ["src/infrastructure/smtp-mailer.ts"]
+++

A layer says how to build a service. `InMemoryOrderStore` is `Layer.sync(OrderRepository, …)`: when the shop starts,
it creates the map and returns an object of the shape `OrderRepository` declares. `SmtpMailer` is a function that
returns a layer, because the host and port are configuration.

The layer is built once and shared by every effect that runs with it: the orders placed by two calls land in the same
map.

A layer can also require other services. An audit log that stamps entries with the shop's clock is a layer that needs
the clock: `Layer.provide` gives it one, and the checkout never hears about the clock. The `add-audit-log` exercise
asks you to build exactly that.
