+++
id = "trade-offs"
title = "When three fields are enough"
+++

A page that loads once and never refreshes gets little from an `AsyncResult`: the three fields stay in agreement when
nothing changes them twice. The value grows with refreshes, retries and requests that overlap.

The page here is plain DOM. The same atom plugs into React with `@effect/atom-react`: `useAtomValue(order)` returns the
`AsyncResult`, and `Suspense` can show the `Initial` case. Libraries such as TanStack Query keep a cache of requests with
the same states; what Effect adds is the type of the errors, from the request to the page.

Related concepts:

- [`effect-typed-errors-ts`](typika:effect-typed-errors-ts): the errors of the request are typed errors.
- [`effect-retry-ts`](typika:effect-retry-ts): retry the request before showing `ShopUnavailableError`.
- [`effect-derived-state-ts`](typika:effect-derived-state-ts): atoms derived from other atoms.
