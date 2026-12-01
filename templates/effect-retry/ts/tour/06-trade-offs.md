+++
id = "trade-offs"
title = "When a loop is enough"
+++

Retrying is only safe when the call can run twice. Charging a card twice is the classic bug: a timeout does not mean
the provider did nothing. A real gateway needs an idempotency key, so that a retried charge is recognised and not taken
again. The schedule decides when to try; it cannot make the call safe to repeat.

Not every failure should be retried, either. In this template, a declined card is retried like an unavailable
provider; the exercise fixes that.

A loop is fine for a script that calls one service once. A `Schedule` earns its place when retries appear in several
places, when their policy changes, and when tests must check it. Vitest's fake timers can speed up the base's tests
too, but they patch the global timers for the whole test.

Related concepts:

- [`effect-typed-errors-ts`](typika:effect-typed-errors-ts): the retry can choose by error tag.
- [`outbox-ts`](typika:outbox-ts): retrying across restarts, when a process may stop between attempts.
