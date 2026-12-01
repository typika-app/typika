import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { describe, expect, it } from 'vitest'
import { AuditLog } from '../src/audit/audit-log.ts'
import { findOrder, placeOrder } from '../src/checkout/checkout-service.ts'
import { Notifier } from '../src/checkout/notifier.ts'
import { InMemoryOrderStore } from '../src/infrastructure/in-memory-order-store.ts'
import { grace, orderOf } from './order-fixture.ts'

describe('placeOrder', () => {
  it('works with any notifier it is given', () => {
    const recipients: string[] = []
    const notifier = Layer.succeed(Notifier, {
      notify: (recipient) =>
        Effect.sync(() => {
          recipients.push(recipient)
        }),
    })
    const auditLog = Layer.succeed(AuditLog, { record: () => Effect.void })

    Effect.runSync(
      placeOrder(orderOf(grace, 5990)).pipe(Effect.provide(Layer.mergeAll(InMemoryOrderStore, notifier, auditLog)))
    )

    expect(recipients).toEqual([grace.email])
  })

  it('looks an order up with nothing but a store', () => {
    expect(Effect.runSync(findOrder('order-1').pipe(Effect.provide(InMemoryOrderStore)))).toBeUndefined()
  })
})
