import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import products from '@/catalogue/products.json'
import { productSchema } from '@/catalogue/schemas'
import { previewOffers } from '@/import/offers'
import { KNOWN_STORES } from '@/store-integrations/stores'

test('the curated BetaTech prices import without a rejected row', () => {
  // Tests run from the project's root folder.
  const text = readFileSync('supabase/prices/betatech-2026-12-18.csv', 'utf8')
  const store = KNOWN_STORES.find(({ id }) => id === 'betatech')!
  const { rows, missingColumns, unknownColumns } = previewOffers(text, {
    format: 'csv',
    store,
    products: productSchema.array().parse(products),
    offers: [],
    now: '2026-12-18T12:17:00Z',
  })
  expect(missingColumns).toEqual([])
  expect(unknownColumns).toEqual([])
  expect(rows.length).toBe(13)
  for (const row of rows)
    expect([row.label, row.status]).toEqual([row.label, 'new'])
})
