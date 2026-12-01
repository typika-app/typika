# Services and layers base: confirming an order

The starting point of `effect-dependency-inversion-ts`, and the code of `dependency-inversion-ts`. When a customer
places an order, `CheckoutService` saves it and emails a confirmation. It receives its `OrderRepository` and its
`Notifier` through its constructor, and `openShop` picks the implementations.

The code works and its tests pass. Every test that builds `CheckoutService` passes both dependencies, even to look an
order up, and `openShop` wires by hand whatever those dependencies need. Open `effect-dependency-inversion-ts` to see
the same behaviour with Effect services and layers, or start the `add-audit-log` exercise there.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start
npm test
```
