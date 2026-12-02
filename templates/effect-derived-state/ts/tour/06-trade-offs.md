+++
id = "trade-offs"
title = "When to store a value"
+++

Derived atoms recompute from their source on each change. A total over a few lines costs nothing; a value computed
over thousands of rows, or one that needs a request, is better stored, or made an async atom.

The page here is plain DOM: a `render` function and a subscription. The same atoms plug into React with
`@effect/atom-react`: `useAtomValue(cartView)` replaces the subscription, and the atoms do not change.

A framework store, a signal library or a selector library solves the same problem. What Effect brings is the same
model for synchronous values and for values that come from an `Effect`, with their errors in the type.

Related concepts:

- [`observer-ts`](typika:observer-ts): the base is an observer written by hand.
- [`effect-async-state-ts`](typika:effect-async-state-ts): an atom whose value comes from a request.
