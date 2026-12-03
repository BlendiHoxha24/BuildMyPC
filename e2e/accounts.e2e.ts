import type { Page } from '@playwright/test'
import { ACCOUNTS, ADMIN } from './addresses.ts'
import {
  answerQuestions,
  choose,
  expect,
  expectNoSidewaysScroll,
  openMenuLink,
  test,
} from './fixtures.ts'

test.use({ baseURL: ACCOUNTS })

async function signIn(page: Page, { email, password }: typeof ADMIN) {
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
}

async function register(page: Page) {
  const account = {
    email: `${crypto.randomUUID()}@example.com`,
    password: 'secret-123',
  }
  await page.getByRole('link', { name: 'Create account' }).click()
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('New password').fill(account.password)
  await page.getByRole('button', { name: 'Create account' }).click()
  return account
}

test('a build survives signing out, and is shared only by link', async ({
  page,
  browser,
}) => {
  await page.goto('/build')
  await answerQuestions(page, 1200)
  await choose(page, '6-core AM5')
  await page.getByRole('link', { name: 'Sign in to save' }).click()
  const account = await register(page)

  // The draft made as a visitor is still here.
  await page.getByLabel('Build name').fill('Family PC')
  await page.getByRole('button', { name: 'Save build' }).click()
  await expect(page.getByRole('button', { name: 'Build saved' })).toBeVisible()
  await page.getByRole('link', { name: 'See parts list' }).click()
  await page.getByRole('button', { name: 'Create link' }).click()
  const link = await page.getByLabel('Link to this parts list').inputValue()
  const own = page.url()

  // Someone else can open the link, but not the build itself.
  const visitor = await (await browser.newContext()).newPage()
  await visitor.goto(link)
  await expect(visitor.getByText('Sample 6-core AM5 processor')).toBeVisible()
  await expect(visitor.getByText(account.email)).toHaveCount(0)
  await visitor.goto(own)
  await expect(visitor.getByText('Sample 6-core AM5 processor')).toHaveCount(0)

  await openMenuLink(page, 'Account')
  await expectNoSidewaysScroll(page)
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto('/builds')
  await signIn(page, account)
  await page.getByRole('button', { name: /^Open.*Family PC/ }).click()
  await expect(page.getByLabel('Build name')).toHaveValue('Family PC')
})

test('the assistant suggests a part, and the person accepts it', async ({
  page,
}) => {
  await page.goto('/build')
  await answerQuestions(page, 1200)
  await page.getByRole('link', { name: 'Sign in to ask' }).click()
  await register(page)
  await page.getByRole('button', { name: 'This applies to me' }).click()
  await page.getByLabel('Your question').fill('Which processor?')
  await page.getByRole('button', { name: 'Send' }).click()
  await expect(
    page.getByText('This processor suits your budget.'),
  ).toBeVisible()
  await expect(page.getByText('Chosen by the AI assistant.')).toBeVisible()
  await page.getByRole('button', { name: 'Accept' }).click()
  await expect(
    page.getByRole('heading', { name: 'Suggested motherboard' }),
  ).toBeVisible()
})

test('only administrators reach the admin pages', async ({ page }, info) => {
  await page.goto('/login?next=/admin')
  await register(page)
  await expect(page.getByText('Administrators only')).toBeVisible()

  await openMenuLink(page, 'Account')
  await page.getByRole('button', { name: 'Sign out' }).click()
  await page.goto('/login?next=/admin/import')
  await signIn(page, ADMIN)
  const name = `Test chip ${info.project.name} ${info.retry}`
  await page.getByLabel('File', { exact: true }).setInputFiles({
    name: 'products.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(`brand,name,socket\nAMD,${name},AM5\nAMD,Bad,AM9`),
  })
  await page.getByRole('button', { name: 'Import 1 row' }).click()
  await expect(page.getByText('Imported: 1. Rejected: 1.')).toBeVisible()
})
