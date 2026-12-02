+++
id = "derived-type"
title = "A type with two sides"
file = "src/shop/money.ts"
region = "derived-type"
also = ["src/shop/order.ts"]
+++

`PriceSchema` does more than check. Its encoded side is a string such as `"12.50"`; its decoded side is `Money`, in
cents. `Schema.decodeTo` says how to go from one to the other, and back: decoding builds `Money`, encoding writes the
string again for a response.

So a schema has two types. `typeof OrderSchema.Type` is the `Order` the shop works with, with `Money` in its lines;
`typeof OrderSchema.Encoded` is the JSON the client sends, with strings. `order.ts` derives `Customer`, `OrderLine` and
`Order` from the schemas instead of declaring them: change a field in the schema, and every use of the type follows.

In the base, the conversion from `"12.50"` to cents was one more line in the checks, after the cast, and the two shapes
of an order were never written down.
