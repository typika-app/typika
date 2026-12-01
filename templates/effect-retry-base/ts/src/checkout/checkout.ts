import { GatewayUnavailableError, PaymentDeclinedError, type PaymentGateway } from '../payment/payment-gateway.ts'
import { totalOf, type Order } from '../shop/order.ts'
import { chargeWithRetry } from './charge-with-retry.ts'

export type CheckoutResponse = {
  readonly status: number
  readonly body: string
}

export const placeOrder = async (gateway: PaymentGateway, order: Order): Promise<CheckoutResponse> => {
  try {
    await chargeWithRetry(gateway, order.customer.email, totalOf(order))
    return { status: 201, body: 'Order confirmed' }
  } catch (error) {
    if (error instanceof PaymentDeclinedError) return { status: 402, body: 'Your card was declined' }
    if (error instanceof GatewayUnavailableError) return { status: 503, body: 'Payment is unavailable, try again later' }
    throw error
  }
}
