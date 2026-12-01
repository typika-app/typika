# Hexagonal architecture with Effect: the orders module

The shop's orders can be placed, paid, shipped, delivered and cancelled, and each step saves the order, charges or
refunds the card, publishes an event and emails the customer. This template writes the hexagonal architecture with
[Effect](https://effect.website): the ports are services, the adapters are layers, the use cases say in their type
which ports they need, and an `HttpApi` in front declares the schema and the errors of each endpoint.

Compare it with its base, `naive-crud-ts`, where one HTTP handler does all of it, and with `hexagonal-ts`, the same
architecture with interfaces and classes.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # places, pays, ships and cancels orders through the HTTP API
npm test
```

## What to look at

- `src/orders/domain/order.ts`: the order and its rules, failing with tagged errors.
- `src/orders/ports.ts`: the driven ports, as `Context.Service` keys.
- `src/orders/order-service.ts`: the use cases, whose types list the ports they use.
- `src/orders/adapters/`: an `HttpApi` in front; storage, payments, email, the broker and the clock behind, as layers.
- `src/open-shop.ts`: the one place that provides a layer for each port.
