import { money, type Money } from './money.ts'

export type Product = {
  readonly sku: string
  readonly name: string
  readonly price: Money
}

export const PRODUCTS: readonly Product[] = [
  { sku: 'MUG-01', name: 'Stoneware mug', price: money(1200) },
  { sku: 'TEA-GREEN', name: 'Green tea, 100 g', price: money(850) },
  { sku: 'KETTLE-01', name: 'Gooseneck kettle', price: money(5990) },
]

export const productOf = (sku: string): Product => {
  const product = PRODUCTS.find((candidate) => candidate.sku === sku)
  if (product === undefined) throw new Error(`Unknown product ${sku}`)
  return product
}
