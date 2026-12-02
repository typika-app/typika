import { describe, expect, it } from 'vitest'
import { openCart } from '../src/open-cart.ts'
import { money } from '../src/shop/money.ts'

const fill = (cart: ReturnType<typeof openCart>) => {
  for (const sku of ['MUG-01', 'MUG-01', 'MUG-01', 'TEA-GREEN', 'TEA-GREEN']) cart.add(sku)
}

describe('promo code', () => {
  it('takes 10% off the total with WELCOME10', () => {
    const cart = openCart()
    fill(cart)

    cart.applyPromoCode('WELCOME10')

    expect(cart.view().total).toEqual(money(4770))
  })

  it('moves the free shipping banner with the discounted total', () => {
    const cart = openCart()
    fill(cart)

    cart.applyPromoCode('WELCOME10')

    expect(cart.view().banner).toBe('2.30 EUR away from free shipping')
  })

  it('keeps the discount when the cart changes afterwards', () => {
    const cart = openCart()
    cart.applyPromoCode('WELCOME10')
    fill(cart)

    cart.remove('TEA-GREEN')

    expect(cart.view()).toMatchObject({ itemCount: 3, total: money(3240), banner: '17.60 EUR away from free shipping' })
  })

  it('leaves the total as it is for an unknown code', () => {
    const cart = openCart()
    fill(cart)

    cart.applyPromoCode('FREESTUFF')

    expect(cart.view().total).toEqual(money(5300))
  })
})
