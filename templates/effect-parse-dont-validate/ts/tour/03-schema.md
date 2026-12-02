+++
id = "schema"
title = "One description of an order"
file = "src/shop/order.ts"
region = "schema"
+++

A `Schema.Struct` describes the shape of an order: a customer, a non-empty array of lines. Each field is itself a
schema. `Schema.Literals` lists the tiers, `Schema.Int` refuses `1.5`, and `.check(...)` adds a constraint such as
`isMinLength(1)` or `isGreaterThan(0)`, with a message of your own when the default one is not clear enough.

The same description serves every job. Decoding uses it to check a body; the types below are computed from it; it
could print a JSON Schema for the API documentation, or generate test data.

Compare with the base: what used to be a `typeof`, a regular expression and a `throw` per field is now one line per
field, next to its name. A field that is added here is checked and typed at once, because there is nowhere else to add
it.
