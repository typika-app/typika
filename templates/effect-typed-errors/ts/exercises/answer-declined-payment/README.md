# Answer a declined card

Since the last deploy, a customer whose card is declined gets an error page instead of a message, and the tests in
`tests/declined-payment.test.ts` fail. The editor already shows where: `answerCheckout` in
`src/checkout/checkout-handler.ts` does not compile.

Make the checkout answer `402` with `Your card was declined` again, and keep the stock untouched.

Done when all tests pass.
