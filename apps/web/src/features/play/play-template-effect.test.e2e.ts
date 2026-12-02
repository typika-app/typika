import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const TYPES_TIMEOUT = 60_000

const OPEN_SHOP = join(
  import.meta.dirname,
  '..',
  '..',
  '..',
  '..',
  '..',
  'templates',
  'effect-dependency-inversion',
  'ts',
  'src',
  'open-shop.ts'
)

const openShopFile = async (page: Page) => {
  await page.goto('/play/effect-dependency-inversion-ts')
  await expect(page.getByRole('tree', { name: 'Fichiers' })).toBeVisible()
  await page.getByRole('treeitem', { name: 'open-shop.ts' }).click()
}

const firstError = (page: Page) => page.locator('.cm-lintRange-error').first()

test.describe('an Effect template in the editor', () => {
  test('shows the requirements of a call on hover', async ({ page }) => {
    await openShopFile(page)

    const call = editor(page).getByText('placeOrder', { exact: true }).last()
    await expect(async () => {
      await page.mouse.move(0, 0)
      await call.hover()
      await expect(page.getByRole('tooltip')).toContainText('Effect<OrderId, never, OrderRepository | Notifier>', {
        timeout: 1_000,
      })
    }).toPass({ timeout: TYPES_TIMEOUT })
  })

  test('names the missing service as soon as its layer is removed, before any run', async ({ page }) => {
    const source = await readFile(OPEN_SHOP, 'utf8')
    await openShopFile(page)
    await expect(async () => {
      await page.mouse.move(0, 0)
      await editor(page).getByText('placeOrder', { exact: true }).last().hover()
      await expect(page.getByRole('tooltip')).toContainText('Effect<OrderId', { timeout: 1_000 })
    }).toPass({ timeout: TYPES_TIMEOUT })
    await page.mouse.move(0, 0)
    await expect(firstError(page)).toHaveCount(0)

    await editor(page).click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.keyboard.insertText(source.replace(", SmtpMailer('smtp.shop.example', 587)", ''))

    await expect(firstError(page)).toBeVisible()
    await page.getByRole('tab', { name: 'Problèmes' }).click()
    await expect(page.getByText(/Type 'Notifier' is not assignable to type 'OrderRepository'/)).toBeVisible()
  })
})
