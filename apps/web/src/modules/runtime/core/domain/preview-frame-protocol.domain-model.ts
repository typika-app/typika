import * as Schema from 'effect/Schema'

export const PREVIEW_FRAME_PATH = '/runtime/preview.html'

export const PreviewFrameMessageSchema = Schema.Union([
  Schema.TaggedStruct('PreviewFrameReady', {}),
  Schema.TaggedStruct('ShowPreview', { html: Schema.String }),
])

export type PreviewFrameMessage = typeof PreviewFrameMessageSchema.Type
