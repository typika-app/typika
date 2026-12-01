+++
id = "catch-tag"
title = "An answer for each tag"
file = "src/checkout/checkout-handler.ts"
region = "catch-tag"
+++

`Effect.catchTags` takes one function per tag. Each one receives its own error, with its own fields: `error.sku` is
typed only in the `OutOfStockError` case. A tag that `placeOrder` cannot fail with is a type error, so a typo or a
removed failure shows up too.

Each case turns the failure into a response, so the error channel empties. The annotation
`Effect.Effect<CheckoutResponse>` says so: its error type defaults to `never`. Remove a case, and the remaining error no
longer fits `never`; the code stops compiling, and the editor points at `answer`.

Only then does `Effect.runSync` run the work. This is the edge of the program, where the description becomes an
answer.
