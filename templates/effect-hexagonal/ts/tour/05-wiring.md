+++
id = "wiring"
title = "One layer per port"
file = "src/open-shop.ts"
region = "wiring"
also = ["tests/order-service.test.ts"]
+++

`openShop` creates the infrastructure, turns each piece into a layer, and merges them. The annotation
`Layer.Layer<Ports>` lists every port: leave `EmailNotifier(mailer)` out, and the editor says that `Notifier` is
missing, before anything runs.

`HttpRouter.provideRequest` hands the layers to the handlers, and `toWebHandler` turns the API into a function from a
web `Request` to a `Response`. That function is what a server would call; here, `http.handle` calls it directly.

Open `order-service.test.ts`. It provides the same use cases with other layers: a gateway that always approves, a
notifier that collects into an array. Like the wiring of `hexagonal-ts`, it swaps adapters without touching the
core; unlike it, nothing needs a constructor, and the type of each use case tells the test what to provide.
