# Add an audit log

Accounting asks for an audit log: every placed order must be recorded, with the time of the shop's clock, so that they
can match it with the payments. Looking an order up is not an event and records nothing.

A teammate wrote the tests in `tests/audit-log.test.ts`. They expect `openShop()` to return, next to `checkout`:

- a `clock` whose `setNow(date)` sets the time the shop sees;
- an `auditLog` whose `entries` list `{ at, event }`, with `at` as an ISO string and `event` as `order-1 placed`.

The SMTP mailer and the in-memory store stay as they are. Start with `src/open-shop.ts` and
`src/checkout/checkout-service.ts`.

Done when all tests pass.
