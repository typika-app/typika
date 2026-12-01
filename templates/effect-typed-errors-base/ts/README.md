# Typed errors base: a checkout that throws

The starting point of `effect-typed-errors-ts`. When a customer places an order, the checkout checks the stock, charges
the card and takes the units. A missing product and a declined card are thrown as exceptions, and the checkout handler
turns them into responses with `instanceof`.

The code works and its tests pass, but `placeOrder` says it returns an `OrderId`: nothing in its type tells the handler
which failures to expect. Open `effect-typed-errors-ts` to see the same behaviour with the failures in the type, or
start the `refuse-unshippable-address` exercise there to feel the difference.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start
npm test
```
