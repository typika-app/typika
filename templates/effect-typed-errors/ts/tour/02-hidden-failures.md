+++
id = "hidden-failures"
title = "A signature that does not tell"
+++

Before this template, `placeOrder` threw:

```ts
placeOrder: (order) => {
  stock.ensureAvailable(order.lines)
  payments.charge(order.customer, totalOf(order))
  …
}
```

Its type was `(order: Order) => OrderId`. Both failures happen two calls deeper, in `Stock` and `PaymentGateway`, and
nothing in that type mentions them. The handler caught them with `instanceof`, because someone had read the code.

Now add a third failure deep in the checkout. Everything compiles. The handler has no branch for it, so it rethrows,
and the customer sees an error page. You find out from a bug report, not from the compiler.

A `catch (error)` gives you `unknown`. TypeScript cannot say which exceptions a function throws, so it cannot check that
you handled them.
