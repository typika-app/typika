import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { expect, test, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const PREVIEW_TIMEOUT = 60_000

const TEMPLATE_DIR = join(import.meta.dirname, '..', '..', '..', '..', '..', 'templates', 'effect-derived-state', 'ts')
const SOLUTION_DIR = join(TEMPLATE_DIR, 'exercises', 'apply-promo-code', 'solution')

const tree = (page: Page) => page.getByRole('tree', { name: 'Fichiers' })
const exercisePanel = (page: Page) => page.getByRole('region', { name: 'Exercice' })

const results = (page: Page) => page.getByRole('region', { name: 'Résultats des tests' })

const preview = (page: Page) =>
  page.frameLocator('iframe[title="Aperçu de index.html"]').frameLocator('iframe[title="Preview"]')

const runTests = async (page: Page) => {
  await page.getByRole('button', { name: 'Tests', exact: true }).click()
  await expect(results(page).getByText(/^\d+ réussis?$/)).toBeVisible({ timeout: PREVIEW_TIMEOUT })
}

const replaceFile = async (page: Page, path: string, content: string) => {
  await tree(page).locator(`[data-path="${path}"]`).click()
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.insertText(content)
}

const createFile = async (page: Page, sibling: string, name: string, content: string) => {
  await tree(page).locator(`[data-path="${sibling}"]`).click()
  await page.getByRole('button', { name: 'Nouveau fichier' }).click()
  await page.keyboard.type(name)
  await page.keyboard.press('Enter')
  await expect(tree(page).getByRole('treeitem', { name })).toBeVisible()
  await editor(page).click()
  await page.keyboard.insertText(content)
}

const runPage = async (page: Page, template: string) => {
  await page.goto(`/play/${template}`)
  await expect(tree(page)).toBeVisible()
  await page.getByRole('button', { name: 'Exécuter', exact: true }).click()
  await expect(page.getByRole('tab', { name: 'Aperçu' })).toHaveAttribute('aria-selected', 'true')
}

test.describe('an Effect frontend template', () => {
  test('derives the cart totals in the preview, and passes its tests', async ({ page }) => {
    await runPage(page, 'effect-derived-state-ts')

    const shop = preview(page)
    await expect(shop.getByText('Your cart is empty.')).toBeVisible({ timeout: PREVIEW_TIMEOUT })
    await shop.getByRole('button', { name: 'Add Stoneware mug' }).click()
    await expect(shop.getByRole('heading', { name: 'Cart · 1 items' })).toBeVisible()
    await expect(shop.getByRole('status')).toHaveText('38.00 EUR away from free shipping')

    await shop.getByRole('button', { name: 'Add Gooseneck kettle' }).click()
    await expect(shop.getByRole('heading', { name: 'Cart · 2 items' })).toBeVisible()
    await expect(shop.getByText('Total 71.90 EUR')).toBeVisible()
    await expect(shop.getByRole('status')).toHaveText('Shipping is free')

    await runTests(page)
  })

  test('solves the promo code exercise by moving the cart onto atoms', async ({ page }) => {
    const solution = (path: string) => readFile(join(SOLUTION_DIR, path), 'utf8')
    await page.goto('/play/effect-derived-state-ts?exercise=apply-promo-code')
    await expect(tree(page)).toBeVisible()
    await runTests(page)
    await expect(exercisePanel(page).getByText('0 / 4 tests cibles verts')).toBeVisible()

    await replaceFile(page, 'package.json', await readFile(join(TEMPLATE_DIR, 'package.json'), 'utf8'))
    await createFile(page, 'src/cart/cart.ts', 'cart-atoms.ts', await solution('src/cart/cart-atoms.ts'))
    await createFile(page, 'src/cart/cart.ts', 'promo-codes.ts', await solution('src/cart/promo-codes.ts'))
    await replaceFile(page, 'src/open-cart.ts', await solution('src/open-cart.ts'))
    await runTests(page)

    await expect(exercisePanel(page).getByText('4 / 4 tests cibles verts')).toBeVisible()
    await expect(exercisePanel(page).getByText('Exercice réussi.')).toBeVisible()
  })

  test('shows the order once loaded, and its next stage on refresh', async ({ page }) => {
    await runPage(page, 'effect-async-state-ts')

    const order = preview(page)
    await expect(order.getByRole('heading', { name: 'Order order-42' })).toBeVisible({ timeout: PREVIEW_TIMEOUT })
    await expect(order.getByText('placed', { exact: true })).toBeVisible()

    await order.getByRole('button', { name: 'Refresh' }).click()
    await expect(order.getByText('packed', { exact: true })).toBeVisible()
  })
})
