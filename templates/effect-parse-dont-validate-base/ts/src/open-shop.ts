import { OrderBook } from './checkout/order-book.ts'
import { postOrder } from './checkout/order-endpoint.ts'

export const openShop = () => {
  const orders = new OrderBook()
  return { orders, postOrder: (body: unknown) => postOrder(orders, body) }
}
