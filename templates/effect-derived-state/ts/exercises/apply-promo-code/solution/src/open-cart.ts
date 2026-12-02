import { Atom, AtomRegistry } from 'effect/reactivity'

import { cartLines, cartView, promoCode } from './cart/cart-atoms.ts'
import { addProduct, withoutProduct, withQuantity, type CartLine } from './cart/cart-lines.ts'
import type { CartView } from './cart/cart-view.ts'
import { productOf } from './shop/product.ts'

export const openCart = (registry = AtomRegistry.make()) => {
  const change = (f: (lines: readonly CartLine[]) => readonly CartLine[]) =>
    Atom.batch(() => registry.update(cartLines, f))

  return {
    view: (): CartView => registry.get(cartView),
    onChange: (listener: (view: CartView) => void): (() => void) => registry.subscribe(cartView, listener),
    add: (sku: string) => change((lines) => addProduct(lines, productOf(sku))),
    setQuantity: (sku: string, quantity: number) => change((lines) => withQuantity(lines, sku, quantity)),
    remove: (sku: string) => change((lines) => withoutProduct(lines, sku)),
    applyPromoCode: (code: string) => Atom.batch(() => registry.set(promoCode, code)),
  }
}
