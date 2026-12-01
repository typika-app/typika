+++
id = "adapters"
title = "An API that declares its errors"
file = "src/orders/adapters/http-orders-api.ts"
region = "driving-adapter"
also = ["src/orders/adapters/in-memory-order-repository.ts", "src/orders/adapters/email-notifier.ts"]
+++

The driving adapter is an `HttpApi`. Each endpoint declares its path, the schema of its payload and of its answer, and
the errors it can send, each with its status: `BadRequest` is a 400, `Conflict` a 409. A malformed body is refused by
the schema before any handler runs.

The handlers call the use cases and translate the domain's errors with `Effect.catchTags`. The translation is checked
both ways: a domain error left unanswered does not fit the errors the endpoint declares, and an HTTP error the
endpoint does not declare is refused too.

The driven adapters go the other way. `InMemoryOrderRepository` and `EmailNotifier` are functions that take the
infrastructure and return a `Layer` for one port. The classes in `src/infrastructure/` did not change.
