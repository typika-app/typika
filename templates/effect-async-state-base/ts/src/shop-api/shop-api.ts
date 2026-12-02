import type { Order } from '../order/order.ts'

export type ApiAnswer = { readonly status: 200; readonly order: Order } | { readonly status: 404 | 503 }

export type ShopApi = {
  readonly getOrder: (orderId: string) => Promise<ApiAnswer>
}
