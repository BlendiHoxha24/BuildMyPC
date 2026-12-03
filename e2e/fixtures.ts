import { test as base, expect, type Page } from '@playwright/test'

/** A test that also fails if the browser reports an error, such as a CSP block. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ context }, run) => {
      const problems: string[] = []
      context.on('console', (message) => {
        if (message.type() === 'error')
          problems.push(message.text() + ' ' + message.location().url)
      })
      context.on('weberror', (error) => problems.push(error.error().message))
      await run(problems)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

export async function answerQuestions(page: Page, budget: number) {
  await page.getByLabel('Budget in euros').fill(String(budget))
  await page.getByLabel('Gaming').check()
  await page.getByRole('button', { name: 'Choose parts' }).click()
}

/** Chooses a part in the open list. */
export async function choose(page: Page, name: string) {
  const button = new RegExp(`^(Choose|Replace)\\b.*${name}`)
  await page.getByRole('button', { name: button }).click()
}

export const next = (page: Page) =>
  page.getByRole('button', { name: /^Next: / }).click()

/** Opens the menu first on screens where the links are folded away. */
export async function openMenuLink(page: Page, name: string) {
  const menu = page.getByRole('button', { name: 'Menu' })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole('navigation', { name: 'Main' }).getByText(name).click()
}

export async function expectNoSidewaysScroll(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(extra, `${page.url()} scrolls sideways`).toBeLessThanOrEqual(0)
}
