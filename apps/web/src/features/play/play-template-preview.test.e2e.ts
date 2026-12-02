import { expect, test, type Page } from '@playwright/test'

import { editor } from '../../e2e/fixtures/strategy-ts.fixture.ts'

const tree = (page: Page) => page.getByRole('tree', { name: 'Fichiers' })

const createFile = async (page: Page, next: string, name: string, content: string) => {
  await tree(page).locator(`[data-path="${next}"]`).click()
  await page.getByRole('button', { name: 'Nouveau fichier' }).click()
  await page.keyboard.type(name)
  await page.keyboard.press('Enter')
  await expect(tree(page).getByRole('treeitem', { name })).toBeVisible()
  await editor(page).click()
  await page.keyboard.insertText(content)
}

const replaceFile = async (page: Page, path: string, content: string) => {
  await tree(page).locator(`[data-path="${path}"]`).click()
  await editor(page).click()
  await page.keyboard.press('ControlOrMeta+A')
  await page.keyboard.insertText(content)
}

const PAGE_SCRIPT = (n: number) => `const out = document.getElementById('out')
if (out) out.textContent = \`built \${${n} + 2}\`
`

test('shows the page of a project in the preview, and rebuilds it on Run', async ({ page }) => {
  const violations: Array<string> = []
  page.on('console', (message) => {
    if (/Content Security Policy|Cross-Origin|Embedder/i.test(message.text())) violations.push(message.text())
  })
  await page.goto('/play/strategy-ts')
  await expect(tree(page)).toBeVisible()

  await createFile(
    page,
    'README.md',
    'index.html',
    '<p id="out">static</p><script type="module" src="./src/page.ts"></script>'
  )
  await createFile(page, 'src/main.ts', 'page.ts', PAGE_SCRIPT(40))
  await replaceFile(
    page,
    'tsconfig.json',
    JSON.stringify(
      {
        compilerOptions: {
          target: 'es2022',
          module: 'nodenext',
          lib: ['es2022', 'dom'],
          strict: true,
          noEmit: true,
          allowImportingTsExtensions: true,
          erasableSyntaxOnly: true,
          verbatimModuleSyntax: true,
          skipLibCheck: true,
        },
        include: ['src', 'tests'],
      },
      null,
      2
    )
  )
  await page.getByRole('button', { name: 'Exécuter', exact: true }).click()

  await expect(page.getByRole('tab', { name: 'Aperçu' })).toHaveAttribute('aria-selected', 'true')
  const shown = page.frameLocator('iframe[title="Aperçu de index.html"]').frameLocator('iframe[title="Preview"]')
  await expect(shown.getByText('built 42')).toBeVisible({ timeout: 30_000 })

  await replaceFile(page, 'src/page.ts', PAGE_SCRIPT(50))
  await page.getByRole('button', { name: 'Exécuter', exact: true }).click()
  await expect(shown.getByText('built 52')).toBeVisible()
  await expect(page.getByRole('tab', { name: /^Problèmes/ })).toHaveText('Problèmes0')
  expect(violations).toEqual([])
})
