+++
id = "async-result"
title = "One value for the state of the request"
file = "src/order/order-status.ts"
region = "async-result"
+++

The page reads an `AsyncResult`, one value with three cases: `Initial`, `Success` and `Failure`. It cannot be loading
and failed at once, or hold an order and an error side by side.

`AsyncResult.matchWithError` turns it into the view, with one function per case. `onError` receives the typed error,
so the message comes from its `_tag` and its fields, and `onDefect` covers what is not an error of the type, a bug in
`fetchOrder` for instance.

Each case also has a `waiting` flag. It is `true` while a new run is on its way, and the case keeps the last value.
This page ignores it for now: the exercise uses it.
