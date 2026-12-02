import { ProjectPathSchema } from '@typika/runtime-core'

export const PREVIEW_DOCUMENT = ProjectPathSchema.make('index.html')

const SCRIPT_TAG = /<script\b([^>]*)>\s*<\/script>/gi
const ATTRIBUTE = (name: string) => new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i')
const REMOTE = /^[a-z][a-z\d+.-]*:|^\/\//i

const attribute = (attributes: string, name: string) => {
  const match = ATTRIBUTE(name).exec(attributes)
  return match === null ? undefined : (match[1] ?? match[2] ?? match[3])
}

const moduleScript = (html: string) =>
  [...html.matchAll(SCRIPT_TAG)].find(([, attributes = '']) => {
    const src = attribute(attributes, 'src')
    return attribute(attributes, 'type') === 'module' && src !== undefined && !REMOTE.test(src)
  })

export const previewEntry = (html: string): string | undefined => {
  const src = attribute(moduleScript(html)?.[1] ?? '', 'src')
  return src?.replace(/^\.?\//, '')
}

export const inlinePreviewEntry = (html: string, code: string): string => {
  const script = moduleScript(html)
  if (script === undefined) return html
  const inline = `<script type="module">${code.replaceAll(/<\/script/gi, '<\\/script')}</script>`
  return html.slice(0, script.index) + inline + html.slice(script.index + script[0].length)
}
