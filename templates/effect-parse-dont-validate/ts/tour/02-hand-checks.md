+++
id = "hand-checks"
title = "Checks that drift from the type"
+++

Before this template, the endpoint checked the body by hand:

```ts
if (typeof customer.email !== 'string' || !EMAIL.test(customer.email))
  throw new InvalidRequestError('A customer needs a valid email')
// … one check per field
return { customer: customer as Customer, lines: body.lines.map(parseLine) }
```

The `Order` type lives in another file. Nothing links the two: add a field to `Order` and forget its check, and the cast
lets an order without it through. The compiler trusts `as Customer`, and so does every function after it. Extra fields
slip through the cast too.

Each check throws, so the client learns about one problem at a time, with a message that names the check, not the
field. That is validation: the code looks at the data, then goes on with the same untyped value and a promise.
