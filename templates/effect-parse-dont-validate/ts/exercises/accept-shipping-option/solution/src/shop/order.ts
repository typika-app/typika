import * as Schema from 'effect/Schema'

import { addMoney, multiplyMoney, PriceSchema, ZERO, type Money } from './money.ts'
import { ShippingOptionSchema } from './shipping-option.ts'

// #region tour:schema
export const CustomerSchema = Schema.Struct({
  name: Schema.String.check(Schema.isMinLength(1)),
  email: Schema.String.check(Schema.isPattern(/^[^@\s]+@[^@\s]+$/, { message: 'Expected an email address' })),
  tier: Schema.Literals(['regular', 'member']),
})

export const OrderLineSchema = Schema.Struct({
  sku: Schema.String.check(Schema.isMinLength(1)),
  unitPrice: PriceSchema,
  quantity: Schema.Int.check(Schema.isGreaterThan(0)),
})

export const OrderSchema = Schema.Struct({
  customer: CustomerSchema,
  lines: Schema.Array(OrderLineSchema).check(Schema.isMinLength(1)),
  shipping: ShippingOptionSchema,
})
// #endregion

export type Sku = string

export type Customer = typeof CustomerSchema.Type

export type OrderLine = typeof OrderLineSchema.Type

export type Order = typeof OrderSchema.Type

export const totalOf = (order: Order): Money =>
  order.lines.reduce((sum, line) => addMoney(sum, multiplyMoney(line.unitPrice, line.quantity)), ZERO)
