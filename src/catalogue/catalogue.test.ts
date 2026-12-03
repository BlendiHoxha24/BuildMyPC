import { expect, test } from 'vitest'
import { demoOffers, demoStores } from '@/catalogue/demoData'
import { demoProducts } from '@/catalogue/demoProducts'
import { findLowestOffer } from '@/catalogue/offers'
import { matchesPreference } from '@/catalogue/preferences'
import { offerSchema, productSchema } from '@/catalogue/schemas'
import { COMPONENT_CATEGORIES } from '@/types/component'

test('demo data satisfies the schemas and its references resolve', () => {
  expect(productSchema.array().safeParse(demoProducts).error).toBeUndefined()
  expect(offerSchema.array().safeParse(demoOffers).error).toBeUndefined()
  const productIds = demoProducts.map(({ id }) => id)
  const storeIds = demoStores.map(({ id }) => id)
  expect(new Set(productIds).size).toBe(productIds.length)
  for (const offer of demoOffers) {
    expect(productIds).toContain(offer.productId)
    expect(storeIds).toContain(offer.storeId)
  }
})

test('every category has demo parts, all named as samples', () => {
  expect(new Set(demoProducts.map(({ category }) => category))).toEqual(
    new Set(COMPONENT_CATEGORIES),
  )
  for (const { name } of demoProducts) expect(name).toMatch(/^Sample /)
})

test('specifications with unknown names or spellings are rejected', () => {
  const product = {
    id: 'xx',
    name: 'x',
    brand: 'x',
    category: 'cpu',
    status: 'approved',
    isDemo: false,
  }
  const isValid = (specs: object) =>
    productSchema.safeParse({ ...product, specs }).success
  expect(isValid({ socket: 'AM5' })).toBe(true)
  expect(isValid({ socket: 'Socket AM5' })).toBe(false)
  expect(isValid({ sokcet: 'AM5' })).toBe(false)
})

test('offers with a non-web link are rejected', () => {
  const offer = { ...demoOffers[0], productUrl: 'javascript:alert(1)' }
  expect(offerSchema.safeParse(offer).success).toBe(false)
})

test('the lowest offer ignores sold-out listings', () => {
  expect(findLowestOffer(demoOffers, 'demo-psu')?.storeId).toBe('store-a')
  expect(findLowestOffer(demoOffers, 'unknown')).toBeUndefined()
})

test('preferences match processors and graphics cards by brand', () => {
  const preferred = demoProducts
    .filter((product) =>
      matchesPreference(product, { cpuPlatform: 'Intel', gpuBrand: 'AMD' }),
    )
    .map(({ id }) => id)
  expect(preferred).toEqual(['demo-cpu-intel', 'demo-gpu-amd'])
})
