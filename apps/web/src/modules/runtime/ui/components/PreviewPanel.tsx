import * as Option from 'effect/Option'
import * as Schema from 'effect/Schema'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  PreviewFrameMessageSchema,
  type PreviewFrameMessage,
} from '../../core/domain/preview-frame-protocol.domain-model.ts'
import type { ProjectPreview } from '../../core/programs/preview-project/preview-project.program.ts'

export type PreviewPanelProps = {
  readonly preview: ProjectPreview | undefined
  readonly isLoading: boolean
  readonly hasDiagnostics: boolean
  readonly failure: string | undefined
  readonly onRefresh: () => void
}

const decodeMessage = Schema.decodeUnknownOption(PreviewFrameMessageSchema)

const usePreviewFrame = (preview: ProjectPreview | undefined) => {
  const frame = useRef<HTMLIFrameElement>(null)
  const [readyWindow, setReadyWindow] = useState<MessageEventSource | null>(null)
  const origin = preview === undefined ? undefined : new URL(preview.frameUrl).origin

  useEffect(() => {
    const onMessage = (event: MessageEvent<unknown>) => {
      if (event.origin !== origin || event.source === null || event.source !== frame.current?.contentWindow) return
      if (Option.getOrUndefined(decodeMessage(event.data))?._tag === 'PreviewFrameReady') setReadyWindow(event.source)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [origin])

  useEffect(() => {
    const target = frame.current?.contentWindow
    if (preview === undefined || origin === undefined || target == null || target !== readyWindow) return
    target.postMessage({ _tag: 'ShowPreview', html: preview.html } satisfies PreviewFrameMessage, origin)
  }, [preview, origin, readyWindow])

  return frame
}

export const PreviewPanel = ({ preview, isLoading, hasDiagnostics, failure, onRefresh }: PreviewPanelProps) => {
  const { t } = useTranslation('runtime')
  const frame = usePreviewFrame(preview)
  const status = (() => {
    if (isLoading) return t('preview.loading')
    if (hasDiagnostics) return t('preview.compileFailed')
    if (failure !== undefined) return t('preview.failed', { message: failure })
    return preview === undefined ? t('preview.empty') : undefined
  })()
  return (
    <section aria-label={t('preview.label')} className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
        <p role="status" className="text-sm text-fg-muted">
          {status}
        </p>
        <button
          type="button"
          onClick={onRefresh}
          className="rounded px-2 py-0.5 text-sm text-link hover:bg-surface-raised hover:text-link-hover"
        >
          {t('preview.refresh')}
        </button>
      </div>
      {preview === undefined ? null : (
        <iframe
          ref={frame}
          title={t('preview.frame')}
          src={preview.frameUrl}
          sandbox="allow-scripts allow-same-origin"
          className="min-h-0 flex-1 border-0 bg-white"
        />
      )}
    </section>
  )
}
