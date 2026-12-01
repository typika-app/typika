import { expect, test, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const tree = (page: Page) => page.getByRole('tree', { name: 'Fichiers' })

const replaceFile = async (page: Page, path: string, content: string) => {
  await tree(page).locator(`[data-path="${path}"]`).click()
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.insertText(content)
}

test('runs tests that import effect from the package CDN', async ({ page }) => {
  const violations: Array<string> = []
  page.on('console', (message) => {
    if (/Content Security Policy|Cross-Origin|Embedder/i.test(message.text())) violations.push(message.text())
  })
  await page.goto('/play/strategy-ts')
  await expect(tree(page)).toBeVisible()

  await replaceFile(
    page,
    'package.json',
    JSON.stringify({ name: 'strategy-ts', private: true, type: 'module', dependencies: { effect: '4.1.7' } }, null, 2)
  )
  await replaceFile(
    page,
    'tests/quote.test.ts',
    [
      "import * as Effect from 'effect/Effect'",
      "import { expect, it } from 'vitest'",
      '',
      "it('runs an effect', () => {",
      '  expect(Effect.runSync(Effect.succeed(41).pipe(Effect.map((n) => n + 1)))).toBe(42)',
      '})',
      '',
    ].join('\n')
  )
  await page.getByRole('button', { name: 'Tests', exact: true }).click()

  const results = page.getByRole('region', { name: 'Résultats des tests' })
  await expect(results.getByText(/^\d+ réussis$/)).toBeVisible({ timeout: 30_000 })
  await expect(results.getByText('0 échec')).toBeVisible()
  expect(violations).toEqual([])
})
