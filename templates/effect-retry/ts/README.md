# Retry and timeout with Effect: charging a card

The payment provider is sometimes unavailable. This template retries it with [Effect](https://effect.website):
`charge` returns an `Effect`, `Effect.timeout` turns a call without an answer into a failure, and `Effect.retry` with
an exponential `Schedule` tries again at most three times. The tests move a `TestClock` instead of waiting, so the
delays are checked to the millisecond in a few milliseconds.

Compare it with its base, `effect-retry-base-ts`, where the same policy is a loop with `setTimeout`.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # two orders: one confirmed after two failures, one given up after four attempts
npm test
```

## What to look at

- `src/checkout/charge-with-retry.ts`: the timeout and the retry policy, around the call.
- `src/payment/scripted-gateway.ts`: a provider that follows a script, and notes when each attempt happens.
- `tests/run-with-test-clock.ts`: runs an effect while the test clock jumps a minute ahead.
