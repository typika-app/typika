# Retry only what can pass next time

The checkout retries every failure of the payment provider. When a card is declined, it asks the bank three more
times: the customer waits for nothing, and the bank sees four refusals for one purchase.

A teammate wrote the tests in `tests/transient-only.test.ts`:

- a declined card is tried once, answered with a `402`, and nothing is charged;
- an unavailable provider is still retried.

Start with `src/checkout/charge-with-retry.ts`.

Done when all tests pass.
