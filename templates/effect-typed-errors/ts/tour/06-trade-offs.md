+++
id = "trade-offs"
title = "When to keep throwing"
+++

Typed errors are for failures the caller is expected to answer: a missing product, a declined card, a refused
address. A bug is not one of them. A division by zero or a broken invariant should still crash; Effect calls those
defects and keeps them out of the error channel.

The cost is a second way to write code. Every function on the path returns an `Effect`, and code that does not know
Effect needs `runSync` or `runPromise` at its edge. Wrapping one function of a large codebase brings little: the value
comes when the failures travel through several layers, and the handler at the end must answer them all.

A plain TypeScript union return, `OrderId | OutOfStock`, also puts failures in the type. It works for one call; it gets
heavy when calls chain, because each caller unwraps and forwards by hand.

Related concepts:

- [`effect-parse-dont-validate-ts`](typika:effect-parse-dont-validate-ts): decoding failures are typed errors too.
- [`state-machine-ts`](typika:state-machine-ts): an invalid transition as a typed error.
