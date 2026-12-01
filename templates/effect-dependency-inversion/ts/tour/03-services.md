+++
id = "services"
title = "A service is a key and a shape"
file = "src/checkout/notifier.ts"
region = "services"
also = ["src/checkout/order-repository.ts"]
+++

`Notifier` used to be an interface. It is now a class built with `Context.Service`: the type parameters give its shape,
one `notify` function, and the string `'Notifier'` is the key Effect uses to find its implementation at run time.

The class plays two roles. As a type, it is what appears in the requirements of `placeOrder`. As a value, it is what
`yield*` asks for, and what a layer implements.

The shape returns an `Effect<void>` rather than `void`. The notification becomes part of the same description of work,
so a slow or failing notifier can later be retried or timed out without changing the checkout. The service still
belongs to the checkout, next to the code that needs it: the dependency still points toward the business code.
