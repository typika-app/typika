+++
id = "timeout"
title = "A time limit for each call"
file = "src/checkout/charge-with-retry.ts"
region = "timeout"
+++

`Effect.timeout('1 second')` gives each attempt one second. When the time is up, the call is interrupted, not just
ignored, and the effect fails with a `TimeoutError` in its error channel.

`Effect.catchTag('TimeoutError', ...)` turns that into a `GatewayUnavailableError`: for the checkout, a provider that
does not answer is a provider that is unavailable, and it is retried like one. The order matters. The timeout is inside
the retry, so it limits each attempt; put it outside, and it would limit all four attempts together.

Compare with the base, where `withTimeout` built a second promise, raced it, and cleared its timer in a `finally`. Here
there is no timer to clear: the runtime owns the wait, and the interruption stops the call.
