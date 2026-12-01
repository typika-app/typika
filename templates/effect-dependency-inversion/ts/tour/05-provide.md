+++
id = "provide"
title = "Provided once, checked by the compiler"
file = "src/open-shop.ts"
region = "provide"
+++

`openShop` is still the composition root. `Layer.mergeAll` puts the store and the mailer together, and
`ManagedRuntime.make` builds them once for the life of the shop. Each call then runs with them: `shop.runSync` only
accepts an effect whose requirements the runtime can satisfy.

Try it: remove `SmtpMailer` from `Layer.mergeAll`. Before you click **Run**, the editor underlines
`placeOrder(order)`: it requires a `Notifier`, and nothing provides one. With constructor injection, the same mistake
is a missing argument too, but only for the object you construct; here, the check follows the requirements through
every function, however deep the call.

A test provides other layers to the same functions: `tests/place-order.test.ts` passes a notifier that records the
recipients, and looks an order up with nothing but a store.
