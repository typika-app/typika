import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { ada, orderOf } from './order-fixture.ts'

describe('unshippable address', () => {
  it('answers 422 when the shop does not ship to the country', () => {
    const shop = openShop()

    expect(shop.checkout(orderOf(ada, 'MUG-01', 1, 'US'))).toEqual({ status: 422, body: 'We do not ship to US' })
  })

  it('charges nothing and keeps the stock for an unshippable order', () => {
    const shop = openShop()

    shop.checkout(orderOf(ada, 'MUG-01', 1, 'US'))

    expect(shop.payments.charges).toEqual([])
    expect(shop.stock.unitsOf('MUG-01')).toBe(5)
  })

  it('still confirms an order shipped to Belgium', () => {
    expect(openShop().checkout(orderOf(ada, 'MUG-01', 1, 'BE')).status).toBe(201)
  })
})
