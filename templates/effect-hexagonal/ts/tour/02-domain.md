+++
id = "domain"
title = "A domain that fails with values"
file = "src/orders/domain/order.ts"
region = "domain"
+++

`createOrder` holds the same checks as the base, a valid email, at least one line, whole positive prices and
quantities, but it returns an `Effect<UnsavedOrder, InvalidOrderError>`. A failure is a value in its type, not an
exception, and not a 400 either.

The rest of the file follows the same rule. `ship`, `deliver` and `cancel` take an `Order` and succeed with a new one,
or fail with an `OrderConflictError`. Each error is a `Data.TaggedError`, so the code at the edge can answer it by its
tag.

Nothing in this file imports HTTP, storage, the broker or the mailer, and nothing here needs a service: these effects
have no requirements. They describe a decision; they do not perform one. A test can run them with `Effect.runSync` in
one line.
