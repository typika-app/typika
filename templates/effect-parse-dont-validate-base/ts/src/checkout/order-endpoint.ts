import { formatMoney } from '../shop/money.ts'
import { totalOf } from '../shop/order.ts'
import type { OrderBook, OrderId } from './order-book.ts'
import { InvalidRequestError, parseOrderRequest } from './order-request.ts'

export type OrderResponse =
  | { readonly status: 201; readonly body: { readonly orderId: OrderId; readonly total: string } }
  | { readonly status: 400; readonly body: { readonly errors: readonly string[] } }

export const postOrder = (book: OrderBook, body: unknown): OrderResponse => {
  try {
    const order = parseOrderRequest(body)
    return { status: 201, body: { orderId: book.place(order), total: formatMoney(totalOf(order)) } }
  } catch (error) {
    if (error instanceof InvalidRequestError) return { status: 400, body: { errors: [error.message] } }
    throw error
  }
}
