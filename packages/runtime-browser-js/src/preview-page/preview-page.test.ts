import { describe, expect, it } from 'vitest'

import { inlinePreviewEntry, PREVIEW_DOCUMENT, previewEntry } from './preview-page.ts'

const page = (script: string) => `<!doctype html>
<html>
  <body>
    <main id="cart"></main>
    ${script}
  </body>
</html>
`

describe('previewEntry', () => {
  it('is the module script of the page, as a project path', () => {
    expect(previewEntry(page('<script type="module" src="./src/page.ts"></script>'))).toBe('src/page.ts')
  })

  it('reads the attributes in any order and quoting', () => {
    expect(previewEntry(page("<script src='/src/page.ts' type='module'></script>"))).toBe('src/page.ts')
  })

  it('is undefined for a page without a module script', () => {
    expect(previewEntry(page('<script src="./legacy.js"></script>'))).toBeUndefined()
  })

  it('is undefined for a script loaded from another origin', () => {
    expect(previewEntry(page('<script type="module" src="https://example.com/x.js"></script>'))).toBeUndefined()
  })

  it('is the page served at the root of the project', () => {
    expect(PREVIEW_DOCUMENT).toBe('index.html')
  })
})

describe('inlinePreviewEntry', () => {
  it('replaces the module script with its bundle', () => {
    const html = inlinePreviewEntry(page('<script type="module" src="./src/page.ts"></script>'), 'render(1)')

    expect(html).toContain('<script type="module">render(1)</script>')
    expect(html).not.toContain('src="./src/page.ts"')
    expect(html).toContain('<main id="cart"></main>')
  })

  it('keeps a closing script tag inside the bundle from ending the inline script', () => {
    const html = inlinePreviewEntry(page('<script type="module" src="./src/page.ts"></script>'), 'x = "</script>"')

    expect(html).toContain('<script type="module">x = "<\\/script>"</script>')
  })

  it('leaves a page without a module script as it is', () => {
    const html = page('<p>static</p>')

    expect(inlinePreviewEntry(html, 'render(1)')).toBe(html)
  })
})
