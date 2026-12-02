# Derived state base: a cart that stores its totals

The starting point of `effect-derived-state-ts`. The cart page of a tea shop shows the lines, the number of items, the
total and a free-shipping banner. `Cart` keeps the count, the total and the banner in fields, updates them in each
method that changes the lines, then calls the listeners, and the page renders again.

The code works and its tests pass, but each of `add`, `setQuantity` and `remove` must remember to update every field.
Open `effect-derived-state-ts` to see the same page where the count, the total and the banner are derived from the
lines, or start the `apply-promo-code` exercise there to feel the difference.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # changes the cart and prints each new view
npm test
```

The page, `index.html`, runs in the preview of Typika. Outside Typika, serve it with a bundler that compiles
TypeScript, such as `npx vite`.
