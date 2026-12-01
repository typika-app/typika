import { describe, expect, it } from 'vitest'
import { openShop } from '../src/open-shop.ts'
import { money } from '../src/shop/money.ts'
import { ada, orderOf } from './order-fixture.ts'

describe('checkout', () => {
  it('confirms an order, charges its total and takes its units from the stock', () => {
    const shop = openShop()

    const response = shop.checkout(orderOf(ada, 'MUG-01', 2))

    expect(response).toEqual({ status: 201, body: 'Order order-1 confirmed' })
    expect(shop.payments.charges).toEqual([{ email: ada.email, amount: money(2000) }])
    expect(shop.stock.unitsOf('MUG-01')).toBe(3)
  })

  it('answers 409 and charges nothing when a product is out of stock', () => {
    const shop = openShop()

    const response = shop.checkout(orderOf(ada, 'KETTLE-01', 2))

    expect(response).toEqual({ status: 409, body: 'KETTLE-01 is out of stock' })
    expect(shop.payments.charges).toEqual([])
  })
})
