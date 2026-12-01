Give the refusal its own `Data.TaggedError`, with the country, and fail with it in `placeOrder`. Once the type of
`placeOrder` names it, `answerCheckout` stops compiling until `Effect.catchTags` answers it.
