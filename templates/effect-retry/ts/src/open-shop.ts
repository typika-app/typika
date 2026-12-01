import { placeOrder } from './checkout/checkout.ts'
import type { PaymentGateway } from './payment/payment-gateway.ts'
import type { Order } from './shop/order.ts'

export const openShop = (gateway: PaymentGateway) => ({
  checkout: (order: Order) => placeOrder(gateway, order),
})
