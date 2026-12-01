+++
id = "hand-retry"
title = "A loop around the call"
+++

Before this template, the retry was a loop:

```ts
for (let attempt = 0; ; attempt++) {
  try {
    return await withTimeout(gateway.charge(email, amount), TIMEOUT_MS)
  } catch (error) {
    if (attempt === RETRIES) throw error
    await sleep(FIRST_DELAY_MS * 2 ** attempt)
  }
}
```

It works, but the policy is spread over a counter, a formula and a `try`. `withTimeout` races the call against a
`setTimeout` and must clear the timer, and the call itself keeps running after it loses the race.

The tests are worse off. To check that the checkout gives up after four attempts, they wait for the real delays: about
three seconds for four tests, and they can only count attempts, not check when each one happened.
