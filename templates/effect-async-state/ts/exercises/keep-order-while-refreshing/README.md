# Keep the order on screen while it refreshes

Customers find the page jumpy: each refresh replaces the order with "Loading the order…" for a moment. Product wants
the last order to stay on screen during a refresh, with a "Refreshing…" mark under it.

A teammate wrote the tests in `tests/refreshing.test.ts`. While a refresh is on its way, the view is the last order
with `refreshing: true`; once the answer arrives, the new order with `refreshing: false`. Before the first answer, the
page still shows the loading state.

Start with `src/order/order-status.ts` and `src/order/order-view.ts`.

Done when all tests pass.
