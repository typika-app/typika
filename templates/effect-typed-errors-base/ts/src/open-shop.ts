import { Stock } from './catalogue/stock.ts'
import { answerCheckout } from './checkout/checkout-handler.ts'
import { makeCheckout } from './checkout/place-order.ts'
import { PaymentGateway } from './payment/payment-gateway.ts'
import type { Order } from './shop/order.ts'

export const openShop = () => {
  const stock = new Stock({ 'MUG-01': 5, 'TEA-GREEN': 10, 'KETTLE-01': 1 })
  const payments = new PaymentGateway()
  const checkout = makeCheckout(stock, payments)
  return {
    stock,
    payments,
    checkout: (order: Order) => answerCheckout(checkout, order),
  }
}
