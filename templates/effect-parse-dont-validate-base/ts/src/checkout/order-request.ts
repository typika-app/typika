import { money } from '../shop/money.ts'
import type { Customer, Order, OrderLine } from '../shop/order.ts'

export class InvalidRequestError extends Error {}

const EMAIL = /^[^@\s]+@[^@\s]+$/
const PRICE = /^\d+\.\d{2}$/

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null

const parseLine = (line: unknown): OrderLine => {
  if (!isRecord(line)) throw new InvalidRequestError('Each line must be an object')
  if (typeof line.sku !== 'string' || line.sku === '') throw new InvalidRequestError('Each line needs a sku')
  if (typeof line.unitPrice !== 'string' || !PRICE.test(line.unitPrice))
    throw new InvalidRequestError('A unit price looks like 12.50')
  if (typeof line.quantity !== 'number' || !Number.isInteger(line.quantity) || line.quantity < 1)
    throw new InvalidRequestError('A quantity is a whole number above 0')
  return { sku: line.sku, unitPrice: money(Number(line.unitPrice.replace('.', ''))), quantity: line.quantity }
}

export const parseOrderRequest = (body: unknown): Order => {
  if (!isRecord(body) || !isRecord(body.customer)) throw new InvalidRequestError('An order needs a customer')
  const { customer } = body
  if (typeof customer.name !== 'string' || customer.name === '')
    throw new InvalidRequestError('A customer needs a name')
  if (typeof customer.email !== 'string' || !EMAIL.test(customer.email))
    throw new InvalidRequestError('A customer needs a valid email')
  if (customer.tier !== 'regular' && customer.tier !== 'member')
    throw new InvalidRequestError('A customer tier is regular or member')
  if (!Array.isArray(body.lines) || body.lines.length === 0)
    throw new InvalidRequestError('An order needs at least one line')
  return { customer: customer as Customer, lines: body.lines.map(parseLine) }
}
