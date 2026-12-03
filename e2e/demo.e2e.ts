import { readFile } from 'node:fs/promises'
import { DEMO } from './addresses.ts'
import {
  answerQuestions,
  choose,
  expect,
  expectNoSidewaysScroll,
  next,
  openMenuLink,
  test,
} from './fixtures.ts'

test.use({ baseURL: DEMO })

test('from the homepage to a finished parts list', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await openMenuLink(page, 'Start a build')
  await page.getByRole('button', { name: 'Choose parts' }).click()
  await expect(page.getByText('Enter a whole number')).toBeVisible()
  await answerQuestions(page, 300)

  await choose(page, '6-core AM5')
  await next(page)
  // A part that does not fit is reported, and can be replaced.
  await choose(page, 'LGA1700 Micro-ATX')
  const report = page.getByRole('region', { name: 'Compatibility' })
  await expect(report.getByText('Incompatible').first()).toBeVisible()
  await choose(page, 'AM5 ATX')
  await expect(report.getByText('Incompatible')).toHaveCount(0)
  await expect(page.getByText('Over budget')).toBeVisible()

  // Nothing is lost on reload.
  await page.reload()
  await page.getByLabel('Build name').fill('Lojëra për Çunin')
  await page.getByRole('button', { name: 'Save build' }).click()
  await expect(page.getByRole('button', { name: 'Build saved' })).toBeVisible()

  await page.getByRole('link', { name: 'See parts list' }).click()
  await expect(page.getByText('Sample AM5 ATX motherboard')).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download PDF' }).click()
  const pdf = await readFile(await (await download).path())
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')

  await openMenuLink(page, 'My builds')
  await expect(page.getByText('Lojëra për Çunin').first()).toBeVisible()
})

test('a suggested part can be refused and accepted', async ({ page }) => {
  await page.goto('/build')
  await answerQuestions(page, 1200)
  const panel = page.getByRole('region', { name: 'Suggested processor' })
  const part = panel.getByRole('heading', { level: 3 }).first()
  const suggested = await part.textContent()
  await panel.getByRole('button', { name: 'Show another' }).click()
  await expect(part).not.toHaveText(suggested!)
  await panel.getByRole('button', { name: 'Accept' }).click()
  await expect(
    page.getByRole('region', { name: 'Suggested motherboard' }),
  ).toBeVisible()
})

test('parts can be searched, compared and priced', async ({ page }) => {
  await page.goto('/components')
  await page.getByRole('searchbox').fill('motherboard')
  await page.getByRole('searchbox').press('Enter')
  await expect(page.getByText('3 parts', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Sample AM5 ATX motherboard' }).click()
  await expect(page.getByRole('heading', { name: 'Prices' })).toBeVisible()
  await expect(page.getByText('Demo store A').first()).toBeVisible()
})

test('every page fits the screen in both languages', async ({ page }) => {
  test.slow()
  const paths = [
    '/',
    '/build',
    '/components',
    '/components?category=cpu',
    '/components/demo-cpu',
    '/compare?ids=demo-cpu,demo-cpu-8core,demo-cpu-intel',
    '/stores',
    '/builds',
    '/build/summary',
    '/login',
    '/admin',
    '/admin/products',
    '/admin/products/demo-board',
    '/admin/stores',
    '/admin/import',
    '/admin/activity',
    '/privacy',
    '/terms',
    '/no-such-page',
  ]
  for (const language of ['Shqip', 'English']) {
    await page.goto('/')
    await page.getByRole('button', { name: language }).click()
    for (const path of paths) {
      await page.goto(path)
      await expect(page.locator('main h1')).toBeVisible()
      await expectNoSidewaysScroll(page)
    }
  }
})
