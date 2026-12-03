import type { Offer } from '@/catalogue/schemas'

/** The lowest-priced offer for a product, ignoring listings that are sold out. */
export function findLowestOffer(
  offers: readonly Offer[],
  productId: string,
): Offer | undefined {
  return offers
    .filter(
      (offer) =>
        offer.productId === productId && offer.availability !== 'out-of-stock',
    )
    .reduce<Offer | undefined>(
      (lowest, offer) =>
        !lowest || offer.price < lowest.price ? offer : lowest,
      undefined,
    )
}
