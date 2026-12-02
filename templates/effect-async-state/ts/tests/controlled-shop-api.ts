import type { Order, OrderStage } from '../src/order/order.ts'
import type { ApiAnswer, ShopApi } from '../src/shop-api/shop-api.ts'

export const ORDER_ID = 'order-42'

export const orderAt = (stage: OrderStage): Order => ({ id: ORDER_ID, stage, itemCount: 3 })

export const settle = () => new Promise((resolve) => setTimeout(resolve, 10))

export const controlledShopApi = () => {
  const pending: Array<(answer: ApiAnswer) => void> = []
  const api: ShopApi = { getOrder: () => new Promise((resolve) => pending.push(resolve)) }
  return {
    api,
    calls: () => pending.length,
    answer: async (call: number, answer: ApiAnswer) => {
      await settle()
      pending[call]?.(answer)
      await settle()
    },
  }
}
