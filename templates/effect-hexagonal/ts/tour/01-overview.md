+++
id = "overview"
title = "Rules that only HTTP can reach"
file = "src/main.ts"
+++

Click **Run**: the shop places, pays, ships and cancels orders, and each step prints the email, the broker message
and the card charge it causes. Every call goes through `http.handle`, an HTTP API described with Effect.

In the base, `OrdersHandler` parses the request, checks the business rules, writes the row, charges the card,
publishes and emails, all in one class. To place an order from a CSV import or a scheduled job, you would either copy
that logic or fake an HTTP request to your own handler.

This template has the shape of [`hexagonal-ts`](typika:hexagonal-ts): a core in the middle, adapters around it. What
changes is how the pieces meet. Ports are services that a use case asks for in its type, adapters are layers, and the
compiler checks that every port has one.
