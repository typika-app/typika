import type { Order } from '../shop/order.ts'
import { OutOfStockError, PaymentDeclinedError } from './checkout-errors.ts'
import type { Checkout } from './place-order.ts'

export type CheckoutResponse = {
  readonly status: number
  readonly body: string
}

export const answerCheckout = (checkout: Checkout, order: Order): CheckoutResponse => {
  try {
    const orderId = checkout.placeOrder(order)
    return { status: 201, body: `Order ${orderId} confirmed` }
  } catch (error) {
    if (error instanceof OutOfStockError) return { status: 409, body: `${error.sku} is out of stock` }
    if (error instanceof PaymentDeclinedError) return { status: 402, body: 'Your card was declined' }
    throw error
  }
}
