import { addMoney, multiplyMoney, subtractMoney, ZERO, type Money } from '../shop/money.ts'
import { productOf } from '../shop/product.ts'
import { addProduct, lineOf, withoutProduct, withQuantity, type CartLine } from './cart-lines.ts'
import { shippingBanner, type CartView } from './cart-view.ts'

export class Cart {
  private lines: readonly CartLine[] = []
  private itemCount = 0
  private total: Money = ZERO
  private banner = shippingBanner(ZERO)
  private readonly listeners = new Set<(view: CartView) => void>()

  view(): CartView {
    return { lines: this.lines, itemCount: this.itemCount, total: this.total, banner: this.banner }
  }

  onChange(listener: (view: CartView) => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  add(sku: string): void {
    const product = productOf(sku)
    this.lines = addProduct(this.lines, product)
    this.itemCount += 1
    this.total = addMoney(this.total, product.price)
    this.banner = shippingBanner(this.total)
    this.notify()
  }

  setQuantity(sku: string, quantity: number): void {
    const line = lineOf(this.lines, sku)
    if (line === undefined) return
    if (quantity <= 0) return this.remove(sku)
    const difference = quantity - line.quantity
    this.lines = withQuantity(this.lines, sku, quantity)
    this.itemCount += difference
    this.total = addMoney(this.total, multiplyMoney(line.product.price, difference))
    this.banner = shippingBanner(this.total)
    this.notify()
  }

  remove(sku: string): void {
    const line = lineOf(this.lines, sku)
    if (line === undefined) return
    this.lines = withoutProduct(this.lines, sku)
    this.itemCount -= line.quantity
    this.total = subtractMoney(this.total, multiplyMoney(line.product.price, line.quantity))
    this.banner = shippingBanner(this.total)
    this.notify()
  }

  private notify(): void {
    const view = this.view()
    for (const listener of this.listeners) listener(view)
  }
}
