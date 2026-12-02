import { openOrderStatus } from './open-order-status.ts'
import type { OrderView } from './order/order-view.ts'
import { simulatedShopApi } from './shop-api/simulated-shop-api.ts'

const describe = (view: OrderView) => {
  if (view._tag === 'Loading') return 'Loading…'
  if (view._tag === 'Failed') return view.message
  return `${view.order.id}: ${view.order.stage}, ${view.order.itemCount} items`
}

const status = openOrderStatus(simulatedShopApi(100), 'order-42')
status.onChange((view) => console.log(describe(view)))

const refreshes = setInterval(() => status.refresh(), 300)
setTimeout(() => clearInterval(refreshes), 1300)
