import { OrderStage, type Order } from '../order/order.ts'
import type { ApiAnswer, ShopApi } from './shop-api.ts'

const STAGES = [OrderStage.PLACED, OrderStage.PACKED, OrderStage.SHIPPED]

const answerFor = (orderId: string, call: number): ApiAnswer => {
  if (call % 4 === 0) return { status: 503 }
  const order: Order = { id: orderId, stage: STAGES[Math.min(call - 1, STAGES.length - 1)] ?? OrderStage.SHIPPED, itemCount: 3 }
  return { status: 200, order }
}

export const simulatedShopApi = (delayMs = 600): ShopApi => {
  let calls = 0
  return {
    getOrder: (orderId) => {
      calls += 1
      const answer = answerFor(orderId, calls)
      return new Promise((resolve) => setTimeout(() => resolve(answer), delayMs))
    },
  }
}
