# Retry base: a payment loop with sleeps and timers

The starting point of `effect-retry-ts`. The payment provider is sometimes unavailable, so the checkout retries it:
`chargeWithRetry` is a `for` loop that races each call against a one-second timer and sleeps 100, 200 then 400 ms
between attempts.

The code works and its tests pass, but the policy is tangled with the call, and the tests wait for real time: about
three seconds for four of them. Open `effect-retry-ts` to see the same policy as a `Schedule`, or start the
`retry-only-transient` exercise there to feel the difference.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start
npm test
```
