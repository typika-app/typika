import { Atom } from 'effect/reactivity'

import { addMoney, multiplyMoney, ZERO } from '../shop/money.ts'
import type { CartLine } from './cart-lines.ts'
import { shippingBanner, type CartView } from './cart-view.ts'
import { discounted } from './promo-codes.ts'

export const cartLines = Atom.make<readonly CartLine[]>([]).pipe(Atom.keepAlive)

export const promoCode = Atom.make<string | undefined>(undefined).pipe(Atom.keepAlive)

export const itemCount = Atom.map(cartLines, (lines) => lines.reduce((count, line) => count + line.quantity, 0))

export const subtotal = Atom.map(cartLines, (lines) =>
  lines.reduce((total, line) => addMoney(total, multiplyMoney(line.product.price, line.quantity)), ZERO)
)

export const cartTotal = Atom.make((get) => discounted(get(subtotal), get(promoCode)))

export const banner = Atom.map(cartTotal, shippingBanner)

export const cartView = Atom.make(
  (get): CartView => ({ lines: get(cartLines), itemCount: get(itemCount), total: get(cartTotal), banner: get(banner) })
)
