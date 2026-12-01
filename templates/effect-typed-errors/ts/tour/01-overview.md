+++
id = "overview"
title = "What can go wrong with an order?"
file = "src/main.ts"
+++

A customer places an order: the checkout checks the stock, charges the card, and takes the units. Click **Run**: three
orders, three answers. One is confirmed, one asks for more kettles than the shop has, one comes from a card the bank
declines.

Each failure needs its own answer: a `409` for the stock, a `402` for the card. Forget one, and the customer gets an
error page.

The question this template answers is: **how does the code that answers know every way the call can fail?** With
exceptions, it has to read the code it calls. With Effect, the failures are part of the type, and the compiler checks
that each one gets an answer.

In the next steps you will see failures hidden behind a signature, the errors as values, the channel that carries them,
and the handler that answers them.
