import type { Offer } from '@/catalogue/schemas'

const STALE_AFTER_MS = 7 * 24 * 60 * 60 * 1000

/** Prices older than a week are shown as outdated. */
export function isStale(offer: Offer, now = Date.now()): boolean {
  return now - Date.parse(offer.lastCheckedAt) > STALE_AFTER_MS
}

/** A product's offers: available first, then cheapest first. */
export function offersFor(offers: readonly Offer[], productId: string) {
  const isSoldOut = (offer: Offer) =>
    Number(offer.availability === 'out-of-stock')
  return offers
    .filter((offer) => offer.productId === productId)
    .sort((a, b) => isSoldOut(a) - isSoldOut(b) || a.price - b.price)
}

/** The lowest-priced offer for a product, ignoring listings that are sold out. */
export function findLowestOffer(
  offers: readonly Offer[],
  productId: string,
): Offer | undefined {
  const [first] = offersFor(offers, productId)
  return first?.availability === 'out-of-stock' ? undefined : first
}
