# Apply a promo code

Marketing launches `WELCOME10`: 10% off the total of the cart. The free-shipping banner must follow the discounted
total, and the discount stays when the customer changes the cart after applying the code.

A teammate wrote the tests in `tests/promo-code.test.ts`. They call `cart.applyPromoCode(code)`. An unknown code leaves
the total as it is.

Start with `src/cart/cart.ts`, and count the places where the total is computed.

Done when all tests pass.
