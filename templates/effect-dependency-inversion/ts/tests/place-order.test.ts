import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import { describe, expect, it } from 'vitest'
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

    Effect.runSync(placeOrder(orderOf(grace, 5990)).pipe(Effect.provide(Layer.mergeAll(InMemoryOrderStore, notifier))))

    expect(recipients).toEqual([grace.email])
  })

  it('looks an order up with nothing but a store', () => {
    expect(Effect.runSync(findOrder('order-1').pipe(Effect.provide(InMemoryOrderStore)))).toBeUndefined()
  })
})
