import * as Schema from 'effect/Schema'
import * as SchemaIssue from 'effect/SchemaIssue'

import { OrderSchema } from '../shop/order.ts'

// #region tour:decode
export const decodeOrderRequest = (body: unknown) => Schema.decodeUnknownEffect(OrderSchema)(body, { errors: 'all' })

const toStandardIssues = SchemaIssue.makeFormatterStandardSchemaV1()

export const problemsOf = (error: Schema.SchemaError): readonly string[] =>
  toStandardIssues(error.issue).issues.map(({ path = [], message }) => {
    const where = path.map((segment) => String(typeof segment === 'object' ? segment.key : segment)).join('.')
    return where === '' ? message : `${where}: ${message}`
  })
// #endregion
