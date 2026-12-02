import { describe, expect, it } from 'vitest'
import type { OrderResponse } from '../src/checkout/order-endpoint.ts'
import { openShop } from '../src/open-shop.ts'
import { money } from '../src/shop/money.ts'
import { ada, requestOf } from './request-fixture.ts'

const errorsOf = (response: OrderResponse) => (response.status === 400 ? response.body.errors.join('\n') : '')

describe('order endpoint', () => {
  it('places a valid order, with its prices in cents', () => {
    const shop = openShop()

    const response = shop.postOrder(requestOf())

    expect(response).toEqual({ status: 201, body: { orderId: 'order-1', total: '25.00 EUR' } })
    expect(shop.orders.find('order-1')?.lines).toEqual([{ sku: 'MUG-01', unitPrice: money(1250), quantity: 2 }])
  })

  it('refuses a body that is not an order, and places nothing', () => {
    const shop = openShop()

    const response = shop.postOrder('two mugs please')

    expect(response.status).toBe(400)
    expect(shop.orders.find('order-1')).toBeUndefined()
  })

  it('refuses a customer without a valid email', () => {
    const response = openShop().postOrder(requestOf({ customer: { ...ada, email: 'ada.example.com' } }))

    expect(response.status).toBe(400)
    expect(errorsOf(response)).toMatch(/email/)
  })

  it('refuses a price that is not written in euros and cents', () => {
    const response = openShop().postOrder(requestOf({ lines: [{ sku: 'MUG-01', unitPrice: '12.5', quantity: 2 }] }))

    expect(response.status).toBe(400)
    expect(errorsOf(response)).toMatch(/price/i)
  })

  it('refuses a quantity of zero', () => {
    const response = openShop().postOrder(requestOf({ lines: [{ sku: 'MUG-01', unitPrice: '12.50', quantity: 0 }] }))

    expect(response.status).toBe(400)
    expect(errorsOf(response)).toMatch(/quantity/)
  })

  it('names the path of every problem at once', () => {
    const response = openShop().postOrder(
      requestOf({
        customer: { ...ada, email: 'ada.example.com', tier: 'gold' },
        lines: [{ sku: 'MUG-01', unitPrice: '12.5', quantity: 0 }],
      })
    )

    expect(response).toEqual({
      status: 400,
      body: {
        errors: [
          'customer.email: Expected an email address',
          'customer.tier: Expected "regular" | "member"',
          'lines.0.unitPrice: Expected a price like 12.50',
          'lines.0.quantity: Expected a value greater than 0',
        ],
      },
    })
  })
})
