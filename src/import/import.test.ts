import { describe, expect, test } from 'vitest'
import { demoProducts } from '@/catalogue/demoProducts'
import type { Offer, Product, Store } from '@/catalogue/schemas'
import { parseSpecs, specFields, specToText } from '@/catalogue/specText'
import { previewOffers } from '@/import/offers'
import { previewProducts, productsToCsv } from '@/import/products'
import { acceptedItems } from '@/import/types'
import { COMPONENT_CATEGORIES } from '@/types/component'

const summary = (rows: { row: number; status: string; issues: object[] }[]) =>
  rows.map(({ row, status, issues }) => [row, status, ...issues])

test('every specification survives being written as text', () => {
  for (const { category, specs } of demoProducts) {
    const values: Record<string, unknown> = specs
    const texts = Object.fromEntries(
      specFields(category).map(({ key }) => [key, specToText(values[key])]),
    )
    expect(parseSpecs(category, texts)).toEqual({ specs, issues: [] })
  }
})

describe('product import', () => {
  test.each(COMPONENT_CATEGORIES)('an exported %s file is unchanged', (c) => {
    const csv = productsToCsv(c, demoProducts)
    const { rows } = previewProducts(c, csv, demoProducts)
    expect(new Set(rows.map(({ status }) => status))).toEqual(
      new Set(['unchanged']),
    )
  })

  test('reports every problem with its row, and keeps the good rows', () => {
    const csv = [
      'brand,name,mpn,socket,tdpW,memoryTypes',
      'AMD,Chip One,A-1,AM5,65,DDR5',
      'AMD,Chip Two,A-2,Socket AM5,lots,DDR5',
      ',No brand,A-3,AM5,65,DDR5',
      'amd,Chip One again,a1,AM5,65,DDR5',
      'AMD,"Broken row",A-4',
      '',
      'AMD,Chip Six,A-6,,,DDR4; DDR5',
    ].join('\n')
    const preview = previewProducts('cpu', csv, [])
    expect(summary(preview.rows)).toEqual([
      [2, 'new'],
      [
        3,
        'rejected',
        { code: 'invalid', column: 'socket', value: 'Socket AM5' },
        { code: 'invalid', column: 'tdpW', value: 'lots' },
      ],
      [4, 'rejected', { code: 'required', column: 'brand', value: '' }],
      [5, 'rejected', { code: 'duplicate' }],
      [6, 'rejected', { code: 'malformed' }],
      [8, 'new'],
    ])
    expect(acceptedItems(preview)[1]).toMatchObject({
      id: 'amd-chip-six',
      specs: { memoryTypes: ['DDR4', 'DDR5'] },
    })
  })

  test('updates the existing product when its part number matches', () => {
    const existing: Product = {
      id: 'kept-id',
      category: 'cpu',
      brand: 'AMD',
      name: 'Old name',
      mpn: 'A-1',
      specs: {},
      status: 'draft',
      isDemo: false,
    }
    const csv = 'brand,name,mpn\nAMD,New name,A1'
    const { rows } = previewProducts('cpu', csv, [existing])
    expect(rows[0]).toMatchObject({
      status: 'update',
      item: { id: 'kept-id', name: 'New name', status: 'draft' },
    })
  })

  test('names missing and unknown columns', () => {
    expect(previewProducts('cpu', 'name,sokcet\nx,AM5', [])).toEqual({
      missingColumns: ['brand'],
      unknownColumns: ['sokcet'],
      rows: [],
    })
  })

  test('exported cells cannot run as spreadsheet formulas', () => {
    const product = { ...demoProducts[0]!, name: '=HYPERLINK("http://x")' }
    expect(productsToCsv('cpu', [product])).toContain(`'=HYPERLINK`)
  })
})

describe('offer import', () => {
  const store: Store = {
    id: 'shop',
    name: 'Shop',
    website: 'https://shop.example',
    isDemo: false,
  }
  const base = { category: 'gpu', specs: {}, status: 'approved', isDemo: false }
  const products = [
    {
      ...base,
      id: 'card',
      brand: 'MSI',
      name: 'RTX 5070 Ventus',
      mpn: 'V-1',
      gtin: '1234567890123',
    },
    {
      ...base,
      id: 'card-oc',
      brand: 'MSI',
      name: 'RTX 5070 Ventus OC',
      mpn: 'V-2',
    },
    { ...base, id: 'twin-a', brand: 'A', name: 'Twin' },
    { ...base, id: 'twin-b', brand: 'B', name: 'Twin' },
  ] as Product[]
  const now = '2026-12-03T10:00:00Z'
  const preview = (
    text: string,
    format: 'csv' | 'shopify' | 'google-merchant' = 'csv',
    offers: Offer[] = [],
  ) => previewOffers(text, { format, store, products, offers, now })

  test('matches exact models only', () => {
    const url = 'https://www.shop.example/p'
    const { rows } = preview(
      [
        'gtin,brand,mpn,name,price,currency,url',
        `1234567890123,,,whatever,600,EUR,${url}`,
        `,msi,v2,,650.50,EUR,${url}`,
        `,,,RTX 5070,600,EUR,${url}`,
        `,MSI,V-9,RTX 5070 Ventus,600,EUR,${url}`,
        `,,,Twin,600,EUR,${url}`,
        `,,,msi rtx-5070 ventus,600,EUR,${url}`,
      ].join('\n'),
    )
    expect(summary(rows)).toEqual([
      [2, 'new'],
      [3, 'new'],
      [4, 'rejected', { code: 'unmatched', value: 'RTX 5070' }],
      [5, 'rejected', { code: 'unmatched', value: 'RTX 5070 Ventus' }],
      [6, 'rejected', { code: 'ambiguous', value: 'Twin' }],
      [7, 'rejected', { code: 'duplicate' }],
    ])
    expect(rows[1]?.item).toMatchObject({
      productId: 'card-oc',
      price: 650.5,
      source: 'csv',
      isVerified: false,
      lastCheckedAt: now,
    })
  })

  test('rejects bad prices, currencies and links to other sites', () => {
    const { rows } = preview(
      [
        'productId,price,currency,url',
        'card,"1.299,00",EUR,https://shop.example/p',
        'card,600,USD,https://shop.example/p',
        'card,600,EUR,https://evil.example/p',
        'card,600,EUR,javascript:alert(1)',
        'card,,EUR,https://shop.example/p',
      ].join('\n'),
    )
    expect(rows.map(({ issues }) => issues[0])).toEqual([
      { code: 'invalid', column: 'price', value: '1.299,00' },
      { code: 'invalid', column: 'currency', value: 'USD' },
      { code: 'wrongSite', column: 'url', value: 'https://evil.example/p' },
      { code: 'invalid', column: 'url', value: 'javascript:alert(1)' },
      { code: 'required', column: 'price', value: '' },
    ])
  })

  test('an older file does not replace a newer price', () => {
    const csv = (checkedAt: string) =>
      `productId,price,currency,url,checkedAt\ncard,600,EUR,https://shop.example/p,${checkedAt}`
    const current = preview(csv(now)).rows[0]!.item!
    const status = (checkedAt: string) =>
      preview(csv(checkedAt), 'csv', [current]).rows[0]?.status
    expect(status('2026-12-01T10:00:00Z')).toBe('unchanged')
    expect(status('2026-12-04T10:00:00Z')).toBe('update')
  })

  test('reads a Google Merchant feed', () => {
    const { rows } = preview(
      `<rss xmlns:g="http://base.google.com/ns/1.0"><channel><item>
        <g:id>S1</g:id><title>Card</title><link>https://shop.example/card</link>
        <g:gtin>1234567890123</g:gtin><g:price>699.00 EUR</g:price>
        <g:sale_price>649.00 EUR</g:sale_price><g:availability>in_stock</g:availability>
      </item></channel></rss>`,
      'google-merchant',
    )
    expect(rows[0]?.item).toMatchObject({
      productId: 'card',
      price: 649,
      sku: 'S1',
      availability: 'in-stock',
    })
    expect(preview('not xml', 'google-merchant').missingColumns).toEqual([
      'item',
    ])
  })

  test('reads a Shopify export, skipping image rows', () => {
    const { rows } = preview(
      [
        'Handle,Title,Vendor,Variant SKU,Variant Price,Variant Barcode,Variant Inventory Qty',
        'card,RTX 5070 Ventus,MSI,S1,600.00,1234567890123,0',
        'card,,,,,,',
      ].join('\n'),
      'shopify',
    )
    expect(rows).toHaveLength(1)
    expect(rows[0]?.item).toMatchObject({
      productUrl: 'https://shop.example/products/card',
      availability: 'out-of-stock',
    })
  })
})
