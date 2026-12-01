import * as Schema from 'effect/Schema'

export const ShippingOptionSchema = Schema.Literals(['standard', 'express', 'pickup'])

export type ShippingOption = typeof ShippingOptionSchema.Type
