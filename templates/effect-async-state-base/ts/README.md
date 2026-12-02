# Async state base: an order page with loading flags

The starting point of `effect-async-state-ts`. The order status page of a tea shop loads an order from the shop's API
and refreshes it on demand. `OrderStatus` keeps `loading`, `error` and `order` in fields, sets them around each request,
and calls the listeners, and the page renders again.

The code works and its tests pass, but the three fields can disagree: after a failed refresh, the old order is still
there beside the new error, and when two refreshes overlap, the slower answer wins even if it is the older one. Open
`effect-async-state-ts` to see the same page built on an atom whose value comes from an `Effect`, or start the
`keep-order-while-refreshing` exercise there to feel the difference.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # loads the order, refreshes it a few times, prints each view
npm test
```

The page, `index.html`, runs in the preview of Typika. Outside Typika, serve it with a bundler that compiles
TypeScript, such as `npx vite`.
