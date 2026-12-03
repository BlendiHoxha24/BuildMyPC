import { expect, test } from 'vitest'
import { demoOffers } from '@/catalogue/demoData'
import { findLowestOffer } from '@/catalogue/offers'
import { offerSchema } from '@/catalogue/schemas'

test('demo offers satisfy the offer schema', () => {
  expect(offerSchema.array().safeParse(demoOffers).success).toBe(true)
})

test('offers with a non-web link are rejected', () => {
  const offer = { ...demoOffers[0], productUrl: 'javascript:alert(1)' }
  expect(offerSchema.safeParse(offer).success).toBe(false)
})

test('the lowest offer ignores sold-out listings', () => {
  expect(findLowestOffer(demoOffers, 'demo-psu')?.storeId).toBe('store-a')
  expect(findLowestOffer(demoOffers, 'unknown')).toBeUndefined()
})
