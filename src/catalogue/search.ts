import type { Listing } from '@/catalogue/view'
import { isCategory, type ComponentCategory } from '@/types/component'

export const SORTS = ['name', 'cheapest', 'dearest'] as const
export type Sort = (typeof SORTS)[number]

/** Most parts shown side by side. */
export const MAX_COMPARED = 4

export interface Filters {
  query: string
  category?: ComponentCategory
  brand: string
  minPrice?: number
  maxPrice?: number
  sort: Sort
}

const price = (text: string | null) =>
  text && /^\d+([.,]\d+)?$/.test(text)
    ? Number(text.replace(',', '.'))
    : undefined

/** Filters live in the address, so a search can be shared and reopened. */
export function readFilters(params: URLSearchParams): Filters {
  const category = params.get('category')
  return {
    query: params.get('q') ?? '',
    category: isCategory(category) ? category : undefined,
    brand: params.get('brand') ?? '',
    minPrice: price(params.get('min')),
    maxPrice: price(params.get('max')),
    sort: SORTS.find((sort) => sort === params.get('sort')) ?? 'name',
  }
}

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Finds every word in the brand, model name, part number or barcode. */
function matchesQuery({ product }: Listing, words: string[]) {
  const { brand, name, mpn = '', gtin = '' } = product
  const text = normalize(`${brand} ${name} ${mpn} ${gtin}`)
  return words.every((word) => text.includes(word))
}

export function search(listings: readonly Listing[], filters: Filters) {
  const { query, category, brand, minPrice = 0, maxPrice = Infinity } = filters
  const words = normalize(query).split(/\s+/).filter(Boolean)
  const hasPriceFilter =
    filters.minPrice !== undefined || filters.maxPrice !== undefined
  const found = listings.filter((listing) => {
    const { product, lowest } = listing
    if (category && product.category !== category) return false
    if (brand && product.brand !== brand) return false
    if (hasPriceFilter) {
      if (!lowest || lowest.price < minPrice || lowest.price > maxPrice) {
        return false
      }
    }
    return matchesQuery(listing, words)
  })

  const byName = (a: Listing, b: Listing) =>
    a.product.name.localeCompare(b.product.name)
  if (filters.sort === 'name') return found.sort(byName)
  const direction = filters.sort === 'cheapest' ? 1 : -1
  // Parts without a price come last either way.
  const rank = ({ lowest }: Listing) =>
    lowest ? lowest.price * direction : Infinity
  return found.sort((a, b) => {
    const [first, second] = [rank(a), rank(b)]
    return first === second ? byName(a, b) : first - second
  })
}

export const brandsOf = (
  listings: readonly Listing[],
  category?: ComponentCategory,
) =>
  [
    ...new Set(
      listings
        .filter(({ product }) => !category || product.category === category)
        .map(({ product }) => product.brand),
    ),
  ].sort((a, b) => a.localeCompare(b))
