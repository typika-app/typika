+++
id = "trade-offs"
title = "When a schema is too much"
+++

A schema pays off at a boundary: an HTTP body, a file, a message from a queue, anything that arrives as `unknown`.
Inside the program, values already have their types, and decoding them again only costs time.

The cost is a library to learn and to ship. `effect/Schema` weighs about 300 KB before compression, and its error
messages are written for developers: a public API often maps them to messages of its own, as `PriceSchema` does with
`message`. A form with two fields does not need it.

The idea does not need Effect. Zod, Valibot or a hand-written function that returns `Order | Problems` instead of
throwing all parse rather than validate. What Effect adds is that decoding is an `Effect`, so its errors join the same
channel as the others.

Related concepts:

- [`effect-typed-errors-ts`](typika:effect-typed-errors-ts): a `SchemaError` is a typed error like the others.
- [`adapter-ts`](typika:adapter-ts): the boundary that translates foreign data into your own types.
