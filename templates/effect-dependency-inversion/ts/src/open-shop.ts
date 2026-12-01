import * as Layer from 'effect/Layer'
import * as ManagedRuntime from 'effect/ManagedRuntime'

import { findOrder, placeOrder } from './checkout/checkout-service.ts'
import type { OrderId } from './checkout/order-repository.ts'
import { InMemoryOrderStore } from './infrastructure/in-memory-order-store.ts'
import { SmtpMailer } from './infrastructure/smtp-mailer.ts'
import type { Order } from './shop/order.ts'

// #region tour:provide
export const openShop = () => {
  const shop = ManagedRuntime.make(Layer.mergeAll(InMemoryOrderStore, SmtpMailer('smtp.shop.example', 587)))
  return {
    checkout: {
      placeOrder: (order: Order) => shop.runSync(placeOrder(order)),
      findOrder: (orderId: OrderId) => shop.runSync(findOrder(orderId)),
    },
  }
}
// #endregion
