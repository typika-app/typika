import * as Schema from 'effect/Schema'
import * as SchemaGetter from 'effect/SchemaGetter'

export const MoneySchema = Schema.Struct({
  cents: Schema.Int,
  currency: Schema.Literal('EUR'),
})

export type Money = typeof MoneySchema.Type

export const money = (cents: number): Money => {
  if (!Number.isInteger(cents)) throw new Error(`Money must be a whole number of cents, got ${cents}`)
  return { cents, currency: 'EUR' }
}

export const ZERO = money(0)

export const addMoney = (a: Money, b: Money): Money => money(a.cents + b.cents)

export const multiplyMoney = (amount: Money, factor: number): Money => money(amount.cents * factor)

export const formatMoney = (amount: Money): string => `${(amount.cents / 100).toFixed(2)} ${amount.currency}`

// #region tour:derived-type
export const PriceSchema = Schema.String.check(
  Schema.isPattern(/^\d+\.\d{2}$/, { message: 'Expected a price like 12.50' })
).pipe(
  Schema.decodeTo(MoneySchema, {
    decode: SchemaGetter.transform((price: string) => money(Number(price.replace('.', '')))),
    encode: SchemaGetter.transform((amount: Money) => (amount.cents / 100).toFixed(2)),
  })
)
// #endregion
