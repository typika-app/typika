import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import * as Schema from 'effect/Schema'
import * as HttpApi from 'effect/http-api/HttpApi'
import * as HttpApiBuilder from 'effect/http-api/HttpApiBuilder'
import * as HttpApiEndpoint from 'effect/http-api/HttpApiEndpoint'
import * as HttpApiGroup from 'effect/http-api/HttpApiGroup'
import * as HttpApiSchema from 'effect/http-api/HttpApiSchema'

import { statusOf, type Order } from '../domain/order.ts'
import { cancelOrder, customerHistory, deliverOrder, findOrder, payOrder, placeOrder, shipOrder } from '../order-service.ts'

// #region tour:driving-adapter
class BadRequest extends Schema.TaggedError<BadRequest>()('BadRequest', { error: Schema.String }, { httpApiStatus: 400 }) {}
class PaymentRequired extends Schema.TaggedError<PaymentRequired>()(
  'PaymentRequired',
  { error: Schema.String },
  { httpApiStatus: 402 }
) {}
class NotFound extends Schema.TaggedError<NotFound>()('NotFound', { error: Schema.String }, { httpApiStatus: 404 }) {}
class Conflict extends Schema.TaggedError<Conflict>()('Conflict', { error: Schema.String }, { httpApiStatus: 409 }) {}

const OrderRequestBody = Schema.Struct({
  customer: Schema.Struct({ name: Schema.String, email: Schema.String }),
  lines: Schema.Array(Schema.Struct({ sku: Schema.String, unitPriceCents: Schema.Number, quantity: Schema.Number })),
})

const OrderStatus = Schema.Literals(['pending', 'paid', 'shipped', 'delivered', 'cancelled'])
const StatusView = Schema.Struct({ orderId: Schema.String, status: OrderStatus })
const OrderView = Schema.Struct({
  orderId: Schema.String,
  status: OrderStatus,
  customerEmail: Schema.String,
  totalCents: Schema.Number,
})
const byId = { id: Schema.String }

export const ShopApi = HttpApi.make('shop').add(
  HttpApiGroup.make('orders')
    .add(
      HttpApiEndpoint.post('placeOrder', '/orders', {
        payload: OrderRequestBody,
        success: Schema.Struct({ orderId: Schema.String, totalCents: Schema.Number }).pipe(HttpApiSchema.status(201)),
        error: BadRequest,
      }),
      HttpApiEndpoint.get('findOrder', '/orders/:id', { params: byId, success: OrderView, error: NotFound }),
      HttpApiEndpoint.post('payOrder', '/orders/:id/pay', {
        params: byId,
        payload: Schema.Struct({ cardToken: Schema.String }),
        success: StatusView,
        error: [PaymentRequired, NotFound, Conflict],
      }),
      HttpApiEndpoint.post('shipOrder', '/orders/:id/ship', { params: byId, success: StatusView, error: [NotFound, Conflict] }),
      HttpApiEndpoint.post('deliverOrder', '/orders/:id/deliver', {
        params: byId,
        success: StatusView,
        error: [NotFound, Conflict],
      }),
      HttpApiEndpoint.post('cancelOrder', '/orders/:id/cancel', {
        params: byId,
        payload: Schema.Struct({ reason: Schema.optional(Schema.String) }),
        success: StatusView,
        error: [NotFound, Conflict],
      })
    )
    .add(
      HttpApiEndpoint.get('customerHistory', '/customers/:email/orders', {
        params: { email: Schema.String },
        success: Schema.Struct({
          orderCount: Schema.Number,
          totalSpentCents: Schema.Number,
          lastStatus: Schema.NullOr(OrderStatus),
        }),
      })
    )
)

type DomainError = { readonly message: string }

const badRequest = (error: DomainError) => Effect.fail(new BadRequest({ error: error.message }))
const paymentRequired = (error: DomainError) => Effect.fail(new PaymentRequired({ error: error.message }))
const notFound = (error: DomainError) => Effect.fail(new NotFound({ error: error.message }))
const conflict = (error: DomainError) => Effect.fail(new Conflict({ error: error.message }))
// #endregion

const statusView = (order: Order) => ({ orderId: order.id, status: statusOf(order) })

export const OrdersHandlers = HttpApiBuilder.group(ShopApi, 'orders', (handlers) =>
  handlers
    .handle('placeOrder', ({ payload }) =>
      placeOrder(payload).pipe(
        Effect.map((order) => ({ orderId: order.id, totalCents: order.total.cents })),
        Effect.catchTags({ InvalidOrderError: badRequest })
      )
    )
    .handle('findOrder', ({ params }) =>
      findOrder(params.id).pipe(
        Effect.map((order) => ({
          ...statusView(order),
          customerEmail: order.customer.email,
          totalCents: order.total.cents,
        })),
        Effect.catchTags({ OrderNotFoundError: notFound })
      )
    )
    .handle('payOrder', ({ params, payload }) =>
      payOrder(params.id, payload.cardToken).pipe(
        Effect.map(statusView),
        Effect.catchTags({
          PaymentDeclinedError: paymentRequired,
          OrderNotFoundError: notFound,
          OrderConflictError: conflict,
        })
      )
    )
    .handle('shipOrder', ({ params }) => shipOrder(params.id).pipe(
        Effect.map(statusView),
        Effect.catchTags({ OrderNotFoundError: notFound, OrderConflictError: conflict })
      ))
    .handle('deliverOrder', ({ params }) => deliverOrder(params.id).pipe(
        Effect.map(statusView),
        Effect.catchTags({ OrderNotFoundError: notFound, OrderConflictError: conflict })
      ))
    .handle('cancelOrder', ({ params, payload }) =>
      cancelOrder(params.id, payload.reason ?? 'no reason given').pipe(
        Effect.map(statusView),
        Effect.catchTags({ OrderNotFoundError: notFound, OrderConflictError: conflict })
      )
    )
    .handle('customerHistory', ({ params }) =>
      customerHistory(params.email).pipe(
        Effect.map(({ orderCount, totalSpent, lastStatus }) => ({
          orderCount,
          totalSpentCents: totalSpent.cents,
          lastStatus,
        }))
      )
    )
)

export const OrdersApi = HttpApiBuilder.layer(ShopApi).pipe(Layer.provide(OrdersHandlers))
