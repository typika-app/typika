import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { ada, grace, orderOf } from './order-fixture.ts'

describe('audit log', () => {
  it('records each placed order at the time of the shop clock', () => {
    const shop = openShop()

    shop.clock.setNow(new Date('2026-12-01T10:00:00Z'))
    const first = shop.checkout.placeOrder(orderOf(ada, 1000))
    shop.clock.setNow(new Date('2026-12-01T10:05:00Z'))
    const second = shop.checkout.placeOrder(orderOf(grace, 2000))

    expect(shop.auditLog.entries).toEqual([
      { at: '2026-12-01T10:00:00.000Z', event: `${first} placed` },
      { at: '2026-12-01T10:05:00.000Z', event: `${second} placed` },
    ])
  })

  it('records nothing when an order is looked up', () => {
    const shop = openShop()

    shop.checkout.findOrder('order-1')

    expect(shop.auditLog.entries).toEqual([])
  })
})
