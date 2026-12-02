import { AtomRegistry } from 'effect/reactivity'

import { orderAtom, toView } from './order/order-status.ts'
import type { OrderView } from './order/order-view.ts'
import type { ShopApi } from './shop-api/shop-api.ts'

// #region tour:refresh
export const openOrderStatus = (api: ShopApi, orderId: string, registry = AtomRegistry.make()) => {
  const order = orderAtom(api, orderId)
  registry.mount(order)

  return {
    view: (): OrderView => toView(registry.get(order)),
    onChange: (listener: (view: OrderView) => void): (() => void) =>
      registry.subscribe(order, (result) => listener(toView(result))),
    refresh: () => registry.refresh(order),
  }
}
// #endregion
