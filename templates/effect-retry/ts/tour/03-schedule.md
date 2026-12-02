+++
id = "schedule"
title = "The policy as a value"
file = "src/checkout/charge-with-retry.ts"
region = "schedule"
+++

`Effect.retry` runs the effect again when it fails, as the policy says. `Schedule.exponential('100 millis')` waits 100,
then 200, then 400 ms; `times: 3` stops after three retries, so four attempts in all. If the last one fails too, its
error comes out, with the same type as before.

The call does not know it is retried. `chargeOnce` describes one attempt; `chargeWithRetry` wraps it in a policy. To
change the policy, you change one value: `Schedule.spaced('1 second')` for a fixed delay, `Schedule.jittered` to spread
the retries of many clients.

Because `charge` returns an `Effect` instead of a running `Promise`, retrying it is safe: each attempt runs the
description again from the start, and nothing from the failed attempt leaks into the next one.
