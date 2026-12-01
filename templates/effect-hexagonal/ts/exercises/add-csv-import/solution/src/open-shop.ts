import * as Effect from 'effect/Effect'
import * as Layer from 'effect/Layer'
import * as ManagedRuntime from 'effect/ManagedRuntime'
import * as HttpClientRequest from 'effect/http/HttpClientRequest'
import * as HttpRouter from 'effect/http/HttpRouter'
import * as HttpServer from 'effect/http/HttpServer'
import * as HttpServerRequest from 'effect/http/HttpServerRequest'

import type { HttpRequest, HttpResponse } from './http.ts'
import { CardProcessor } from './infrastructure/card-processor.ts'
import { FakeBroker } from './infrastructure/fake-broker.ts'
import { InMemoryDatabase } from './infrastructure/in-memory-database.ts'
import { ManualClock } from './infrastructure/manual-clock.ts'
import { SmtpMailer } from './infrastructure/smtp-mailer.ts'
import { BrokerEventPublisher } from './orders/adapters/broker-event-publisher.ts'
import { CardPaymentGateway } from './orders/adapters/card-payment-gateway.ts'
import { EmailNotifier } from './orders/adapters/email-notifier.ts'
import { OrdersApi } from './orders/adapters/http-orders-api.ts'
import { importOrders } from './orders/adapters/csv-import-adapter.ts'
import { InMemoryOrderRepository } from './orders/adapters/in-memory-order-repository.ts'
import { ManualShopClock } from './orders/adapters/manual-shop-clock.ts'
import type { Notifier, OrderEventPublisher, OrderRepository, PaymentGateway, ShopClock } from './orders/ports.ts'

type Ports = OrderRepository | PaymentGateway | Notifier | OrderEventPublisher | ShopClock

const toWebRequest = ({ method, path, body }: HttpRequest) => {
  const request = HttpClientRequest.make(method)(`http://shop.example${path}`)
  const withBody = body === undefined ? request : HttpClientRequest.bodyJsonUnsafe(request, body)
  return Effect.runPromise(HttpServerRequest.toWeb(HttpServerRequest.fromClientRequest(withBody)))
}

// #region tour:wiring
export const openShop = () => {
  const cards = new CardProcessor()
  const broker = new FakeBroker()
  const mailer = new SmtpMailer('smtp.shop.example')
  const clock = new ManualClock('2026-10-01T09:00:00Z')
  const adapters: Layer.Layer<Ports> = Layer.mergeAll(
    InMemoryOrderRepository(new InMemoryDatabase()),
    CardPaymentGateway(cards),
    EmailNotifier(mailer),
    BrokerEventPublisher(broker),
    ManualShopClock(clock)
  )
  const { handler } = HttpRouter.toWebHandler(
    OrdersApi.pipe(HttpRouter.provideRequest(adapters), Layer.provide(HttpServer.layerServices)),
    { disableLogger: true }
  )
  const http = {
    handle: async (request: HttpRequest): Promise<HttpResponse> => {
      const response = await handler(await toWebRequest(request))
      const text = await response.text()
      return { status: response.status, body: text === '' ? {} : JSON.parse(text) }
    },
  }
  const core = ManagedRuntime.make(adapters)
  const csvImport = { importOrders: (csv: string) => core.runSync(importOrders(csv)) }
  return { http, csvImport, cards, broker, mailer, clock }
}
// #endregion
