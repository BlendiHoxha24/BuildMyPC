import {
  offerSchema,
  type Offer,
  type Product,
  type Store,
} from '@/catalogue/schemas'
import { writeCsv } from '@/import/csv'
import { isSameProduct, normalizeModel } from '@/import/products'
import type { ImportIssue, ImportPreview, ImportRow } from '@/import/types'
import { OFFER_COLUMNS, type RawOffer } from '@/store-integrations/formats'
import { adapterFor, type OfferFormat } from '@/store-integrations/stores'

export const offerTemplate = () => writeCsv([...OFFER_COLUMNS], [])

/**
 * Finds the exact product a listing is for. Identifiers are tried before the
 * name, and the name has to be identical, so that models never get mixed up.
 */
export function matchProducts(
  raw: RawOffer,
  products: readonly Product[],
): Product[] {
  if (raw.productId) return products.filter(({ id }) => id === raw.productId)
  const key = { id: '', brand: raw.brand ?? '', mpn: raw.mpn, gtin: raw.gtin }
  const exact = products.filter((product) => isSameProduct(product, key))
  if (exact.length > 0 || !raw.name) return exact

  const name = normalizeModel(raw.name)
  return products.filter(
    (product) =>
      // A different identifier means a different model, whatever the name says.
      !(raw.gtin && product.gtin) &&
      !(raw.mpn && product.mpn) &&
      [product.name, `${product.brand} ${product.name}`].some(
        (candidate) => normalizeModel(candidate) === name,
      ),
  )
}

const hostOf = (url: string) =>
  URL.parse(url)?.hostname.replace(/^www\./, '') ?? ''

export function isOnStoreSite(url: string, { website }: Store): boolean {
  if (!website) return true
  const host = hostOf(url)
  const storeHost = hostOf(website)
  return host === storeHost || host.endsWith(`.${storeHost}`)
}

interface PreviewOptions {
  format: OfferFormat
  store: Store
  products: readonly Product[]
  offers: readonly Offer[]
  /** When the file says nothing, prices count as checked at this time. */
  now: string
}

export function previewOffers(
  text: string,
  { format, store, products, offers, now }: PreviewOptions,
): ImportPreview<Offer> {
  const file = adapterFor(store).read(format, text)
  const { missingColumns, unknownColumns } = file
  if (missingColumns.length > 0) {
    return { missingColumns, unknownColumns, rows: [] }
  }

  const seen = new Set<string>()
  const rows = file.offers.map((raw): ImportRow<Offer> => {
    const { row } = raw
    const label = raw.name ?? raw.productId ?? raw.mpn ?? raw.gtin ?? ''
    const reject = (...issues: ImportIssue[]): ImportRow<Offer> => ({
      row,
      label,
      status: 'rejected',
      issues,
    })
    if (raw.isMalformed) return reject({ code: 'malformed' })

    const [product, second] = matchProducts(raw, products)
    if (!product) return reject({ code: 'unmatched', value: label })
    if (second) return reject({ code: 'ambiguous', value: label })

    const result = offerSchema.safeParse({
      productId: product.id,
      storeId: store.id,
      price: /^\d+(\.\d{1,2})?$/.test(raw.price ?? '')
        ? Number(raw.price)
        : raw.price,
      currency: raw.currency,
      availability: raw.availability || 'unknown',
      productUrl: raw.url,
      sku: raw.sku || undefined,
      source: format,
      isVerified: false,
      lastCheckedAt: raw.checkedAt || now,
    })
    if (!result.success) {
      const columns: Record<string, string> = {
        productUrl: 'url',
        lastCheckedAt: 'checkedAt',
      }
      return reject(
        ...result.error.issues.map(({ path }): ImportIssue => {
          const column = columns[String(path[0])] ?? String(path[0])
          const value = (raw as unknown as Record<string, string>)[column]
          return { code: value ? 'invalid' : 'required', column, value }
        }),
      )
    }

    const item = result.data
    if (!isOnStoreSite(item.productUrl, store)) {
      return reject({ code: 'wrongSite', column: 'url', value: raw.url })
    }
    if (seen.has(product.id)) return reject({ code: 'duplicate' })
    seen.add(product.id)

    const current = offers.find(
      (offer) => offer.productId === product.id && offer.storeId === store.id,
    )
    const status = !current
      ? 'new'
      : Date.parse(current.lastCheckedAt) >= Date.parse(item.lastCheckedAt)
        ? 'unchanged' // What we have is as recent as the file.
        : 'update'
    return { row, label: product.name, status, issues: [], item }
  })
  return { missingColumns, unknownColumns, rows }
}
