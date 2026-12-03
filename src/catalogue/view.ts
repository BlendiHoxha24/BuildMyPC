import { offersFor } from '@/catalogue/offers'
import type { Catalogue, Offer, Product, Store } from '@/catalogue/schemas'

/** A product with its offers, available and cheapest first. */
export interface Listing {
  product: Product
  offers: Offer[]
  /** The cheapest offer that is not sold out. */
  lowest: Offer | undefined
}

export interface CatalogueView {
  listings: Listing[]
  byId: ReadonlyMap<string, Listing>
  stores: ReadonlyMap<string, Store>
  /** Some of what is listed is sample data. */
  hasDemoData: boolean
}

/** What visitors see: approved products in visible categories. */
export function toView(catalogue: Catalogue): CatalogueView {
  const offers = new Map<string, Offer[]>()
  for (const offer of catalogue.offers) {
    const group = offers.get(offer.productId)
    if (group) group.push(offer)
    else offers.set(offer.productId, [offer])
  }
  const listings = catalogue.products
    .filter(
      ({ status, category }) =>
        status === 'approved' && !catalogue.hiddenCategories.includes(category),
    )
    .map((product) => {
      const sorted = offersFor(offers.get(product.id) ?? [], product.id)
      const [first] = sorted
      return {
        product,
        offers: sorted,
        lowest: first?.availability === 'out-of-stock' ? undefined : first,
      }
    })
  return {
    listings,
    byId: new Map(listings.map((listing) => [listing.product.id, listing])),
    stores: new Map(catalogue.stores.map((store) => [store.id, store])),
    hasDemoData: listings.some(({ product }) => product.isDemo),
  }
}
