import * as Data from 'effect/Data'
import * as Effect from 'effect/Effect'

import { addMoney, money, multiplyMoney, ZERO, type Money } from '../../shop/money.ts'

export type OrderId = string

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'

export type Customer = {
  readonly name: string
  readonly email: string
}

export type OrderLine = {
  readonly sku: string
  readonly unitPrice: Money
  readonly quantity: number
}

export type Order = {
  readonly id: OrderId
  readonly customer: Customer
  readonly lines: readonly OrderLine[]
  readonly total: Money
  readonly placedAt: Date
  readonly chargeId: string | null
  readonly deliveredAt: Date | null
  readonly isPaid: boolean
  readonly isShipped: boolean
  readonly isDelivered: boolean
  readonly isCancelled: boolean
}

export type UnsavedOrder = Omit<Order, 'id'>

export type OrderLineRequest = {
  readonly sku: string
  readonly unitPriceCents: number
  readonly quantity: number
}

export type OrderRequest = {
  readonly customer: Customer
  readonly lines: readonly OrderLineRequest[]
}

export class InvalidOrderError extends Data.TaggedError('InvalidOrderError')<{ readonly message: string }> {}
export class OrderNotFoundError extends Data.TaggedError('OrderNotFoundError')<{ readonly message: string }> {}
export class OrderConflictError extends Data.TaggedError('OrderConflictError')<{ readonly message: string }> {}
export class PaymentDeclinedError extends Data.TaggedError('PaymentDeclinedError')<{ readonly message: string }> {}

const invalid = (message: string) => Effect.fail(new InvalidOrderError({ message }))
const conflict = (message: string) => Effect.fail(new OrderConflictError({ message }))

const isPositiveInteger = (value: number) => Number.isInteger(value) && value > 0

// #region tour:domain
export const createOrder = (
  { customer, lines }: OrderRequest,
  placedAt: Date
): Effect.Effect<UnsavedOrder, InvalidOrderError> => {
  if (customer.name === '') return invalid('A customer name is required')
  if (!customer.email.includes('@')) return invalid('A valid customer email is required')
  if (lines.length === 0) return invalid('An order needs at least one line')
  for (const line of lines) {
    if (line.sku === '') return invalid('Each line needs a sku')
    if (!isPositiveInteger(line.unitPriceCents) || !isPositiveInteger(line.quantity)) {
      return invalid(`Line ${line.sku} needs a positive whole price and quantity`)
    }
  }

  const orderLines = lines.map(({ sku, unitPriceCents, quantity }) => ({
    sku,
    unitPrice: money(unitPriceCents),
    quantity,
  }))
  return Effect.succeed({
    customer,
    lines: orderLines,
    total: orderLines.reduce((sum, line) => addMoney(sum, multiplyMoney(line.unitPrice, line.quantity)), ZERO),
    placedAt,
    chargeId: null,
    deliveredAt: null,
    isPaid: false,
    isShipped: false,
    isDelivered: false,
    isCancelled: false,
  })
}
// #endregion

export const ensurePayable = (order: Order): Effect.Effect<void, OrderConflictError> => {
  if (order.isCancelled) return conflict(`Order ${order.id} is cancelled`)
  if (order.isPaid) return conflict(`Order ${order.id} is already paid`)
  return Effect.void
}

export const markPaid = (order: Order, chargeId: string): Order => ({ ...order, isPaid: true, chargeId })

export const ship = (order: Order): Effect.Effect<Order, OrderConflictError> => {
  if (order.isCancelled) return conflict(`Order ${order.id} is cancelled`)
  if (!order.isPaid) return conflict(`Order ${order.id} is not paid`)
  if (order.isShipped) return conflict(`Order ${order.id} has already shipped`)
  return Effect.succeed({ ...order, isShipped: true })
}

export const deliver = (order: Order, deliveredAt: Date): Effect.Effect<Order, OrderConflictError> => {
  if (!order.isShipped || order.isDelivered) return conflict(`Order ${order.id} is not on its way`)
  return Effect.succeed({ ...order, isDelivered: true, deliveredAt })
}

export const cancel = (order: Order): Effect.Effect<Order, OrderConflictError> => {
  if (order.isShipped) return conflict(`Order ${order.id} has already shipped`)
  if (order.isCancelled) return conflict(`Order ${order.id} is already cancelled`)
  return Effect.succeed({ ...order, isCancelled: true })
}

export const statusOf = (order: Order): OrderStatus => {
  if (order.isCancelled) return 'cancelled'
  if (order.isDelivered) return 'delivered'
  if (order.isShipped) return 'shipped'
  if (order.isPaid) return 'paid'
  return 'pending'
}
