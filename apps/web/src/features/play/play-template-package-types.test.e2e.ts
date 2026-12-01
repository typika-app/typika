import { expect, test, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const TYPES_TIMEOUT = 60_000

const PROGRAM = "import * as Effect from 'effect/Effect'\n\nexport const program = Effect.succeed(1)\n"

const replaceFile = async (page: Page, path: string, content: string) => {
  await page.getByRole('tree', { name: 'Fichiers' }).locator(`[data-path="${path}"]`).click()
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.insertText(content)
}

const expectEffectTypeOnHover = async (page: Page) => {
  const symbol = editor(page).getByText('program', { exact: true })
  await expect(async () => {
    await page.mouse.move(0, 0)
    await symbol.hover()
    await expect(page.getByRole('tooltip')).toContainText('Effect.Effect<number, never, never>', { timeout: 1_000 })
  }).toPass({ timeout: TYPES_TIMEOUT })
}

test('knows the types of a declared package, and keeps them across a reload', async ({ page, context }) => {
  const declarations: Array<string> = []
  context.on('request', (request) => {
    if (/\/npm\/effect@4\.1\.7\/.*\.d\.ts$/.test(request.url())) declarations.push(request.url())
  })
  await page.goto('/play/strategy-ts')
  await expect(page.getByRole('tree', { name: 'Fichiers' })).toBeVisible()

  await replaceFile(
    page,
    'package.json',
    JSON.stringify({ name: 'strategy-ts', private: true, type: 'module', dependencies: { effect: '4.1.7' } }, null, 2)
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
})
