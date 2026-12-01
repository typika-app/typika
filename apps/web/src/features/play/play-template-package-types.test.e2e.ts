import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { expect, test, type BrowserContext, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const TYPES_TIMEOUT = 60_000

const PROGRAM = "import * as Effect from 'effect/Effect'\n\nexport const program = Effect.succeed(1)\n"

const replaceFile = async (page: Page, path: string, content: string) => {
  await page.getByRole('tree', { name: 'Fichiers' }).locator(`[data-path="${path}"]`).click()
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.insertText(content)
}

const centerOfWord = (page: Page, word: string) =>
  editor(page).evaluate((root, searched) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const index = node.textContent?.indexOf(searched) ?? -1
      if (index === -1) continue
      const range = document.createRange()
      range.setStart(node, index)
      range.setEnd(node, index + searched.length)
      const box = range.getBoundingClientRect()
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
    }
    throw new Error(`No "${searched}" in the editor`)
  }, word)

const expectEffectTypeOnHover = async (page: Page) => {
  await expect(async () => {
    await page.mouse.move(0, 0)
    const { x, y } = await centerOfWord(page, 'program')
    await page.mouse.move(x, y)
    await expect(page.getByRole('tooltip')).toContainText('Effect.Effect<number, never, never>', { timeout: 1_000 })
  }).toPass({ timeout: TYPES_TIMEOUT })
}

const withPersistentProfile = async (
  launch: (profile: string) => Promise<BrowserContext>,
  use: (page: Page) => Promise<void>
) => {
  // WebKit empties the Cache Storage of an ephemeral context on reload, so the cache is checked in a real profile.
  const profile = await mkdtemp(join(tmpdir(), 'typika-package-types-'))
  const context = await launch(profile)
  try {
    await use(await context.newPage())
  } finally {
    await context.close()
    await rm(profile, { recursive: true, force: true })
  }
}

test('knows the types of a declared package, and keeps them across a reload', async ({
  playwright,
  browserName,
  baseURL,
}) => {
  test.setTimeout(3 * TYPES_TIMEOUT)
  await withPersistentProfile(
    (profile) =>
      playwright[browserName].launchPersistentContext(profile, {
        ...(baseURL === undefined ? {} : { baseURL }),
        locale: 'fr-FR',
      }),
    async (page) => {
      const declarations: Array<string> = []
      page.context().on('request', (request) => {
        if (/\/npm\/effect@4\.1\.7\/.*\.d\.ts$/.test(request.url())) declarations.push(request.url())
      })
      await page.goto('/play/strategy-ts')
      await expect(page.getByRole('tree', { name: 'Fichiers' })).toBeVisible()

      await replaceFile(
        page,
        'package.json',
        JSON.stringify(
          { name: 'strategy-ts', private: true, type: 'module', dependencies: { effect: '4.1.7' } },
          null,
          2
        )
      )
      await replaceFile(page, 'src/main.ts', PROGRAM)

      await expectEffectTypeOnHover(page)
      await page.keyboard.press('ControlOrMeta+End')
      await page.keyboard.type('Effect.ge')
      await expect(page.getByRole('option', { name: /^gen/ })).toBeVisible()
      expect(declarations.length).toBeGreaterThan(0)

      declarations.length = 0
      await page.reload()
      await page.getByRole('tree', { name: 'Fichiers' }).locator('[data-path="src/main.ts"]').click()
      await expectEffectTypeOnHover(page)
      expect(declarations).toEqual([])
    }
  )
})
