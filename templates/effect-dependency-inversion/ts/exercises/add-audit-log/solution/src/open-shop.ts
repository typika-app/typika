import * as Layer from 'effect/Layer'
import * as ManagedRuntime from 'effect/ManagedRuntime'

import { findOrder, placeOrder } from './checkout/checkout-service.ts'
import type { OrderId } from './checkout/order-repository.ts'
import { InMemoryAuditLog, inMemoryAuditLogLayer } from './infrastructure/in-memory-audit-log.ts'
import { InMemoryOrderStore } from './infrastructure/in-memory-order-store.ts'
import { ManualClock, manualClockLayer } from './infrastructure/manual-clock.ts'
import { SmtpMailer } from './infrastructure/smtp-mailer.ts'
import type { Order } from './shop/order.ts'

export const openShop = () => {
  const clock = new ManualClock()
  const auditLog = new InMemoryAuditLog()
  const shop = ManagedRuntime.make(
    Layer.mergeAll(
      InMemoryOrderStore,
      SmtpMailer('smtp.shop.example', 587),
      inMemoryAuditLogLayer(auditLog).pipe(Layer.provide(manualClockLayer(clock)))
    )
  )
  return {
    clock,
    auditLog,
    checkout: {
      placeOrder: (order: Order) => shop.runSync(placeOrder(order)),
      findOrder: (orderId: OrderId) => shop.runSync(findOrder(orderId)),
    },
  }
}
