import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { grace, orderOf } from './order-fixture.ts'

describe('declined payment', () => {
  it('answers 402 when the card is declined', () => {
    const shop = openShop()
    shop.payments.declineCardOf(grace.email)

    expect(shop.checkout(orderOf(grace, 'MUG-01', 1))).toEqual({ status: 402, body: 'Your card was declined' })
  })

  it('keeps the stock when the card is declined', () => {
    const shop = openShop()
    shop.payments.declineCardOf(grace.email)

    shop.checkout(orderOf(grace, 'MUG-01', 1))

    expect(shop.stock.unitsOf('MUG-01')).toBe(5)
  })
})
