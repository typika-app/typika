import * as Effect from 'effect/Effect'

import type { Order } from '../shop/order.ts'
import type { Checkout } from './place-order.ts'

export type CheckoutResponse = {
  readonly status: number
  readonly body: string
}

export const answerCheckout = (checkout: Checkout, order: Order): CheckoutResponse => {
  const answer: Effect.Effect<CheckoutResponse> = checkout.placeOrder(order).pipe(
    Effect.map((orderId) => ({ status: 201, body: `Order ${orderId} confirmed` })),
    Effect.catchTags({
      UnshippableAddressError: (error) => Effect.succeed({ status: 422, body: `We do not ship to ${error.country}` }),
      OutOfStockError: (error) => Effect.succeed({ status: 409, body: `${error.sku} is out of stock` }),
      PaymentDeclinedError: () => Effect.succeed({ status: 402, body: 'Your card was declined' }),
    })
  )
  return Effect.runSync(answer)
}
