import type { Order } from './order.ts'

export type OrderView =
  | { readonly _tag: 'Loading' }
  | { readonly _tag: 'Shown'; readonly order: Order; readonly refreshing: boolean }
  | { readonly _tag: 'Failed'; readonly message: string }

export const notFoundMessage = (orderId: string) => `Order ${orderId} was not found`

export const SHOP_UNAVAILABLE_MESSAGE = 'The shop is not answering. Try again in a moment.'
