import { describe, expect, it } from 'vitest'
import type { CartView } from '../src/cart/cart-view.ts'
import { openCart } from '../src/open-cart.ts'
import { money } from '../src/shop/money.ts'

describe('cart', () => {
  it('counts the items and totals the lines', () => {
    const cart = openCart()

    cart.add('MUG-01')
    cart.add('MUG-01')
    cart.add('TEA-GREEN')

    expect(cart.view().itemCount).toBe(3)
    expect(cart.view().total).toEqual(money(3250))
  })

  it('tells how far the cart is from free shipping', () => {
    const cart = openCart()

    cart.add('MUG-01')

    expect(cart.view().banner).toBe('38.00 EUR away from free shipping')
  })

  it('ships for free from 50.00 EUR', () => {
    const cart = openCart()

    cart.add('KETTLE-01')

    expect(cart.view().banner).toBe('Shipping is free')
  })

  it('follows a quantity change and a removal', () => {
    const cart = openCart()
    cart.add('MUG-01')
    cart.add('TEA-GREEN')

    cart.setQuantity('TEA-GREEN', 3)
    cart.remove('MUG-01')

    expect(cart.view()).toMatchObject({ itemCount: 3, total: money(2550), banner: '24.50 EUR away from free shipping' })
    expect(cart.view().lines.map((line) => line.product.sku)).toEqual(['TEA-GREEN'])
  })

  it('sends the new view to the page on each change', () => {
    const cart = openCart()
    const views: CartView[] = []
    cart.onChange((view) => views.push(view))

    cart.add('MUG-01')
    cart.add('KETTLE-01')

    expect(views.map((view) => view.banner)).toEqual(['38.00 EUR away from free shipping', 'Shipping is free'])
  })
})
