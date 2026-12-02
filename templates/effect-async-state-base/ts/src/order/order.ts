export const OrderStage = {
  PLACED: 'placed',
  PACKED: 'packed',
  SHIPPED: 'shipped',
} as const

export type OrderStage = (typeof OrderStage)[keyof typeof OrderStage]

export type Order = {
  readonly id: string
  readonly stage: OrderStage
  readonly itemCount: number
}
