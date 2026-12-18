// Checks the published site with its real database and assistant. Runs only when
// LIVE_SITE and two existing test accounts are given, for example:
// LIVE_SITE=https://example.netlify.app LIVE_USER_1=a@example.com:password
// LIVE_USER_2=b@example.com:password npx playwright test live
import type { Page } from '@playwright/test'
import {
  answerQuestions,
  choose,
  expect,
  openMenuLink,
  test,
} from './fixtures.ts'

const site = process.env.LIVE_SITE
const account = (value = '') => {
  const at = value.indexOf(':')
  return { email: value.slice(0, at), password: value.slice(at + 1) }
}
const first = account(process.env.LIVE_USER_1)
const second = account(process.env.LIVE_USER_2)

test.skip(!site, 'Set LIVE_SITE to check the published site')
test.use({ baseURL: site })

async function signIn(page: Page, { email, password }: typeof first) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

test('a saved build stays private, and is shared only by link', async ({
  page,
  browser,
}, info) => {
  const name = `Live check ${info.project.name} ${Date.now()}`
  await page.goto('/build')
  await answerQuestions(page, 1200)
  await choose(page, 'Core i5-12400F')
  await page.getByRole('link', { name: 'Sign in to save' }).click()
  await signIn(page, first)

  await page.getByLabel('Build name').fill(name)
  await page.getByRole('button', { name: 'Save build' }).click()
  await expect(page.getByRole('button', { name: 'Build saved' })).toBeVisible()
  await page.getByRole('link', { name: 'See parts list' }).click()
  await page.getByRole('button', { name: 'Create link' }).click()
  const link = await page.getByLabel('Link to this parts list').inputValue()
  const own = page.url()

  // A visitor sees the shared list, without the owner's address.
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto(link)
  await expect(visitor.getByText('Core i5-12400F').first()).toBeVisible()
  await expect(visitor.getByText(first.email)).toHaveCount(0)
  await visitor.goto(own)
  await expect(visitor.getByText('Core i5-12400F')).toHaveCount(0)

  // Another account cannot open the build either.
  const other = await (await browser.newContext()).newPage()
  await other.goto('/login?next=/builds')
  await signIn(other, second)
  await expect(other.getByText(name)).toHaveCount(0)
  await other.goto(own)
  await expect(other.getByText('Core i5-12400F')).toHaveCount(0)

  await openMenuLink(page, 'Account')
  await page.getByRole('button', { name: 'Sign out' }).click()
  // The real server takes a moment; leaving earlier would keep the session.
  await expect(page.getByLabel('Email')).toBeVisible()
  await page.goto('/builds')
  await signIn(page, first)
  await page.getByRole('button', { name: new RegExp(`^Open.*${name}`) }).click()
  await expect(page.getByLabel('Build name')).toHaveValue(name)
})

test('only administrators reach the admin pages', async ({ page }) => {
  await page.goto('/login?next=/admin')
  await signIn(page, first)
  await expect(page.getByText('Administrators only')).toBeVisible()
})

test('the assistant answers with a real model', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/build')
  await answerQuestions(page, 1200)
  await page
    .getByRole('link', { name: 'Sign in to ask the AI assistant' })
    .click()
  await signIn(page, first)
  // The conditions are asked once per account.
  const agree = page.getByRole('button', { name: 'This applies to me' })
  const question = page.getByLabel('Your question')
  await expect(agree.or(question)).toBeVisible()
  if (await agree.isVisible()) await agree.click()
  await question.fill('Which processor suits gaming?')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(page.getByText(/^Chosen by the AI assistant/)).toBeVisible({
    timeout: 70_000,
  })
})
