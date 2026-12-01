# Services and layers with Effect: confirming an order

When a customer places an order, the shop saves it and emails a confirmation. This template shows dependency inversion
with [Effect](https://effect.website): `OrderRepository` and `Notifier` are services, `placeOrder` lists them in its
type, `Effect<OrderId, never, OrderRepository | Notifier>`, and `openShop` provides their implementations once, as
layers. Leave one out, and the code does not compile.

Compare it with its base, `effect-dependency-inversion-base-ts`, the code of `dependency-inversion-ts`, where
`CheckoutService` receives the same dependencies through its constructor.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # places two orders; the SMTP mailer prints what it would send
npm test
```

## What to look at

- `src/checkout/notifier.ts` and `src/checkout/order-repository.ts`: the services, owned by the checkout.
- `src/checkout/checkout-service.ts`: each function names the services it needs in its type.
- `src/infrastructure/`: the layers that implement them.
- `src/open-shop.ts`: the one place that provides the layers.
