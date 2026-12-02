import * as Effect from 'effect/Effect'
import * as Option from 'effect/Option'
import * as Schema from 'effect/Schema'

import {
  PreviewFrameMessageSchema,
  type PreviewFrameMessage,
} from '../modules/runtime/core/domain/preview-frame-protocol.domain-model.ts'
import { fetchPublicConfig } from '../modules/shared/core/adapters/app-config.fetch.adapter.ts'

const decodeMessage = Schema.decodeUnknownOption(PreviewFrameMessageSchema)

const config = await Effect.runPromise(fetchPublicConfig('./config.json'))
const appOrigin = new URL(config.publicUrl).origin

document.documentElement.style.cssText = 'height:100%'
document.body.style.cssText = 'height:100%;margin:0'

const show = (html: string) => {
  const page = document.createElement('iframe')
  page.title = 'Preview'
  page.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals')
  page.style.cssText = 'display:block;width:100%;height:100%;border:0;background:#fff'
  page.srcdoc = html
  document.querySelector('iframe')?.remove()
  document.body.append(page)
}

window.addEventListener('message', (event: MessageEvent<unknown>) => {
  if (event.origin !== appOrigin || event.source !== window.parent) return
  const message = Option.getOrUndefined(decodeMessage(event.data))
  if (message?._tag === 'ShowPreview') show(message.html)
})

window.parent.postMessage({ _tag: 'PreviewFrameReady' } satisfies PreviewFrameMessage, appOrigin)
