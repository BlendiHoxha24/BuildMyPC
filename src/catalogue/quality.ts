import { isStale } from '@/catalogue/offers'
import type { Catalogue, Offer, Product } from '@/catalogue/schemas'
import { specFields } from '@/catalogue/specText'

export interface QualityReport {
  drafts: Product[]
  /** No barcode or part number, so stores' listings cannot be matched safely. */
  unidentified: Product[]
  /** Lacks specifications, so some checks end in "Needs verification". */
  incomplete: Product[]
  unlisted: Product[]
  staleOffers: Offer[]
  unverifiedOffers: Offer[]
}

/** What an administrator should look at. Sample data is left out. */
export function reviewCatalogue({
  products,
  offers,
}: Catalogue): QualityReport {
  const real = products.filter(({ isDemo }) => !isDemo)
  const realOffers = offers.filter(({ source }) => source !== 'demo')
  const listed = new Set(realOffers.map(({ productId }) => productId))
  return {
    drafts: real.filter(({ status }) => status === 'draft'),
    unidentified: real.filter(({ gtin, mpn }) => !gtin && !mpn),
    incomplete: real.filter(({ category, specs }) =>
      specFields(category).some(({ key }) => !(key in specs)),
    ),
    unlisted: real.filter(({ id }) => !listed.has(id)),
    staleOffers: realOffers.filter((offer) => isStale(offer)),
    unverifiedOffers: realOffers.filter(({ isVerified }) => !isVerified),
  }
}
