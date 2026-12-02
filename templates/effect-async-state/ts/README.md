# Async state with Effect: an order status page

The order status page of a tea shop loads an order from the shop's API and refreshes it on demand. This template builds
the order as an atom of [Effect](https://effect.website) from an `Effect` that calls the API, with its failures typed:
`OrderNotFoundError` and `ShopUnavailableError`. The page reads one `AsyncResult`, `Initial`, `Success` or `Failure`,
instead of three fields that can disagree, and a refresh keeps only the latest answer.

Compare it with its base, `effect-async-state-base-ts`, where `loading`, `error` and `order` are fields set around each
request.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # loads the order, refreshes it a few times, prints each view
npm test
```

The page, `index.html`, runs in the preview of Typika. Outside Typika, serve it with a bundler that compiles
TypeScript, such as `npx vite`.

## What to look at

- `src/order/fetch-order.ts`: the request as an `Effect`, with its failures in its type.
- `src/order/order-status.ts`: the atom built from that `Effect`, and the view read from its `AsyncResult`.
- `src/open-order-status.ts`: the registry runs the atom, refreshes it, and sends each result to the page.
