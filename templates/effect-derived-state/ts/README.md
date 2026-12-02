# Derived state with Effect: a cart page

The cart page of a tea shop shows the lines, the number of items, the total and a free-shipping banner. This template
keeps the lines in one atom of [Effect](https://effect.website) and derives the rest from it: `itemCount`, `cartTotal`
and `banner` are atoms computed from `cartLines`, and an `AtomRegistry` recomputes them on each change and sends the new
view to the page. Nothing stores a total, so nothing can forget to update one.

Compare it with its base, `effect-derived-state-base-ts`, where `Cart` stores the count, the total and the banner and
updates them in each method.

## Run it

Requires Node.js 23.6 or later.

```sh
npm install
npm start      # changes the cart and prints each new view
npm test
```

The page, `index.html`, runs in the preview of Typika. Outside Typika, serve it with a bundler that compiles
TypeScript, such as `npx vite`.

## What to look at

- `src/cart/cart-atoms.ts`: the source atom and the atoms derived from it.
- `src/open-cart.ts`: the registry that holds the values, the writes and the subscription of the page.
- `src/page/page.ts`: the page renders each view it receives, and knows nothing about how it is computed.
