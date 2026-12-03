import { readCsv } from '@/import/csv'

/** A store's listing as it appears in a file, before matching and validation. */
export interface RawOffer {
  row: number
  productId?: string
  gtin?: string
  brand?: string
  mpn?: string
  name?: string
  sku?: string
  price?: string
  currency?: string
  availability?: string
  url?: string
  checkedAt?: string
  isMalformed?: boolean
}

export interface RawOfferFile {
  missingColumns: string[]
  unknownColumns: string[]
  offers: RawOffer[]
}

export const OFFER_COLUMNS = [
  'productId',
  'gtin',
  'brand',
  'mpn',
  'name',
  'price',
  'currency',
  'availability',
  'url',
  'sku',
  'checkedAt',
] as const

/** BuildMyPC's own template. */
export function readOfferCsv(text: string): RawOfferFile {
  const { columns, rows } = readCsv(text)
  return {
    missingColumns: ['price', 'currency', 'url'].filter(
      (column) => !columns.includes(column),
    ),
    unknownColumns: columns.filter(
      (column) =>
        column && !(OFFER_COLUMNS as readonly string[]).includes(column),
    ),
    offers: rows.map(({ row, values, isMalformed }) => ({
      ...values,
      row,
      isMalformed,
    })),
  }
}

/**
 * A Shopify product export. It has no currency column, so prices are read as
 * euros, the only currency Kosovo stores sell in. Column names differ between
 * the older and newer export.
 */
export function readShopifyExport(
  text: string,
  website: string | undefined,
): RawOfferFile {
  const { columns, rows } = readCsv(text)
  const find = (...names: string[]) =>
    names.find((name) => columns.includes(name))
  const handle = find('Handle', 'URL handle')
  const price = find('Variant Price', 'Price')
  const barcode = find('Variant Barcode', 'Barcode')
  const sku = find('Variant SKU', 'SKU')
  const quantity = find('Variant Inventory Qty', 'Inventory quantity')
  if (!handle || !price || !columns.includes('Title')) {
    const missingColumns = [
      !handle && 'Handle',
      !price && 'Variant Price',
      !columns.includes('Title') && 'Title',
    ].filter((column) => column !== false)
    return { missingColumns, unknownColumns: [], offers: [] }
  }

  // Extra rows for images have no price; extra variants repeat only the handle.
  const titles = new Map<string, Record<string, string>>()
  const offers = rows.flatMap(({ row, values, isMalformed }): RawOffer[] => {
    const key = values[handle] ?? ''
    if (values.Title) titles.set(key, values)
    if (!values[price]) return []
    const main = titles.get(key)
    const stock = quantity ? values[quantity] : ''
    return [
      {
        row,
        isMalformed,
        name: main?.Title,
        brand: main?.Vendor,
        gtin: barcode && values[barcode],
        sku: sku && values[sku],
        price: values[price],
        currency: 'EUR',
        availability: stock
          ? Number(stock) > 0
            ? 'in-stock'
            : 'out-of-stock'
          : 'unknown',
        url: website && new URL(`/products/${key}`, website).href,
      },
    ]
  })
  return { missingColumns: [], unknownColumns: [], offers }
}

/** A Google Merchant Center product feed (RSS or Atom XML). */
export function readMerchantFeed(text: string): RawOfferFile {
  const xml = new DOMParser().parseFromString(text, 'application/xml')
  const items = [...xml.querySelectorAll('item, entry')]
  if (xml.querySelector('parsererror') || items.length === 0) {
    return { missingColumns: ['item'], unknownColumns: [], offers: [] }
  }
  const offers = items.map((item, index): RawOffer => {
    const field = (name: string) =>
      [...item.children]
        .find((child) => child.localName === name)
        ?.textContent.trim() || undefined
    // Prices look like "199.99 EUR".
    const [price, currency] = (
      field('sale_price') ??
      field('price') ??
      ''
    ).split(/\s+/)
    return {
      row: index + 1,
      name: field('title'),
      brand: field('brand'),
      mpn: field('mpn'),
      gtin: field('gtin'),
      sku: field('id'),
      price,
      currency,
      availability: field('availability')?.replace(/[_ ]/g, '-'),
      url: field('link'),
    }
  })
  return { missingColumns: [], unknownColumns: [], offers }
}
