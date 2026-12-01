+++
id = "overview"
title = "What does an order request look like?"
file = "src/main.ts"
+++

The shop receives orders as JSON. Click **Run**: two requests reach the endpoint. The first one is placed. The second
one has four problems: an email without `@`, a tier the shop does not have, a price written `8.5`, a quantity of zero.

The answer lists all four, and each one says where it is: `customer.email`, `lines.0.unitPrice`. The client can fix its
request in one go, instead of sending it again for each mistake.

The question this template answers is: **how do the code that checks a request and the type the rest of the code
relies on stay the same thing?** When they are written apart, they drift. Here the type is derived from the description
that checks it.

In the next steps you will see the hand-written checks of the base, the schema that replaces them, the decoding at the
boundary, and the type that comes out of it.
