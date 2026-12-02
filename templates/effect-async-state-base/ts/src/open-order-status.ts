import { OrderStatus } from './order/order-status.ts'
import type { ShopApi } from './shop-api/shop-api.ts'

export const openOrderStatus = (api: ShopApi, orderId: string) => new OrderStatus(api, orderId)
