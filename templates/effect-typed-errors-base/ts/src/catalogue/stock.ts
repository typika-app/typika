import { OutOfStockError } from '../checkout/checkout-errors.ts'
import type { OrderLine, Sku } from '../shop/order.ts'

export class Stock {
  private readonly units: Map<Sku, number>

  constructor(units: Readonly<Record<Sku, number>>) {
    this.units = new Map(Object.entries(units))
  }

  ensureAvailable(lines: readonly OrderLine[]): void {
    const missing = lines.find((line) => this.unitsOf(line.sku) < line.quantity)
    if (missing !== undefined) throw new OutOfStockError(missing.sku)
  }

  take(lines: readonly OrderLine[]): void {
    for (const line of lines) this.units.set(line.sku, this.unitsOf(line.sku) - line.quantity)
  }

  unitsOf(sku: Sku): number {
    return this.units.get(sku) ?? 0
  }
}
