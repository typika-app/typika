import { Atom } from 'effect/reactivity'

import { addMoney, multiplyMoney, ZERO } from '../shop/money.ts'
import type { CartLine } from './cart-lines.ts'
import { shippingBanner, type CartView } from './cart-view.ts'

// #region tour:source-atom
export const cartLines = Atom.make<readonly CartLine[]>([]).pipe(Atom.keepAlive)
// #endregion

// #region tour:derived-atoms
export const itemCount = Atom.map(cartLines, (lines) => lines.reduce((count, line) => count + line.quantity, 0))

export const cartTotal = Atom.map(cartLines, (lines) =>
  lines.reduce((total, line) => addMoney(total, multiplyMoney(line.product.price, line.quantity)), ZERO)
)

export const banner = Atom.map(cartTotal, shippingBanner)

export const cartView = Atom.make(
  (get): CartView => ({ lines: get(cartLines), itemCount: get(itemCount), total: get(cartTotal), banner: get(banner) })
)
// #endregion
