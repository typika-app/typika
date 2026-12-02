import type { Product } from '../shop/product.ts'

export type CartLine = {
  readonly product: Product
  readonly quantity: number
}

export const lineOf = (lines: readonly CartLine[], sku: string): CartLine | undefined =>
  lines.find((line) => line.product.sku === sku)

export const addProduct = (lines: readonly CartLine[], product: Product): readonly CartLine[] =>
  lineOf(lines, product.sku) === undefined
    ? [...lines, { product, quantity: 1 }]
    : lines.map((line) => (line.product.sku === product.sku ? { ...line, quantity: line.quantity + 1 } : line))

export const withQuantity = (lines: readonly CartLine[], sku: string, quantity: number): readonly CartLine[] =>
  quantity <= 0
    ? withoutProduct(lines, sku)
    : lines.map((line) => (line.product.sku === sku ? { ...line, quantity } : line))

export const withoutProduct = (lines: readonly CartLine[], sku: string): readonly CartLine[] =>
  lines.filter((line) => line.product.sku !== sku)
