import { expect, test } from 'vitest'
import { demoCatalogue } from '@/catalogue/demoData'
import { brandsOf, readFilters, search } from '@/catalogue/search'
import { toView } from '@/catalogue/view'

const { listings } = toView(demoCatalogue)
const find = (query: string) =>
  search(listings, readFilters(new URLSearchParams(query)))
const ids = (query: string) => find(query).map(({ product }) => product.id)

test('searches brand, model and part number, ignoring case and accents', () => {
  expect(ids('q=8-CORE')).toEqual(['demo-cpu-8core'])
  expect(ids('q=am5+sample+8-core')).toEqual(['demo-cpu-8core'])
  const product = { ...listings[0]!.product, name: 'Çelësi', mpn: 'XY-1' }
  const listing = { product, offers: [], lowest: undefined }
  for (const q of ['celesi', 'ÇELËSI', 'xy-1', product.brand]) {
    const params = new URLSearchParams({ q })
    expect(search([listing], readFilters(params))).toHaveLength(1)
  }
  expect(ids('q=nothing')).toEqual([])
})

test('filters by category, brand and price', () => {
  const gpus = find('category=gpu')
  expect(gpus.every(({ product }) => product.category === 'gpu')).toBe(true)
  expect(ids('category=gpu&min=500&max=600')).toEqual(['demo-gpu-amd'])
  const brand = brandsOf(listings, 'gpu')[0]!
  const found = find(`category=gpu&brand=${brand}`)
  expect(found.length).toBeGreaterThan(0)
  expect(found.every(({ product }) => product.brand === brand)).toBe(true)
})

test('parts without a price sort last, and fail a price filter', () => {
  expect(ids('category=case&sort=cheapest').at(-1)).toBe('demo-case-glass')
  expect(ids('category=case&sort=dearest')).toEqual([
    'demo-case-compact',
    'demo-case',
    'demo-case-glass',
  ])
  expect(ids('category=case&min=0')).not.toContain('demo-case-glass')
})

test('ignores filters it does not understand', () => {
  expect(ids('category=toaster&min=abc&sort=random')).toHaveLength(
    listings.length,
  )
})

test('visitors do not see drafts or hidden categories', () => {
  const [first, ...rest] = demoCatalogue.products
  const view = toView({
    ...demoCatalogue,
    products: [{ ...first!, status: 'draft' }, ...rest],
    hiddenCategories: ['gpu'],
  })
  expect(view.byId.has(first!.id)).toBe(false)
  expect(view.listings.some((l) => l.product.category === 'gpu')).toBe(false)
})

test('the lowest price skips sold-out listings', () => {
  expect(toView(demoCatalogue).byId.get('demo-psu')?.lowest?.price).toBe(80)
})
