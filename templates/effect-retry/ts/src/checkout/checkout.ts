import * as Effect from 'effect/Effect'

import type { PaymentGateway } from '../payment/payment-gateway.ts'
import { totalOf, type Order } from '../shop/order.ts'
import { chargeWithRetry } from './charge-with-retry.ts'

export type CheckoutResponse = {
  readonly status: number
  readonly body: string
}

export const placeOrder = (gateway: PaymentGateway, order: Order): Effect.Effect<CheckoutResponse> =>
  chargeWithRetry(gateway, order.customer.email, totalOf(order)).pipe(
    Effect.as({ status: 201, body: 'Order confirmed' }),
    Effect.catchTags({
      PaymentDeclinedError: () => Effect.succeed({ status: 402, body: 'Your card was declined' }),
      GatewayUnavailableError: () =>
        Effect.succeed({ status: 503, body: 'Payment is unavailable, try again later' }),
    })
  )
