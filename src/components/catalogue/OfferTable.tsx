import { isStale } from '@/catalogue/offers'
import type { Offer, Store } from '@/catalogue/schemas'
import type { Listing } from '@/catalogue/view'
import { textLink } from '@/components/ui/buttonStyles'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { formatDate } from '@/utils/formatDate'
import { formatPrice } from '@/utils/formatPrice'

/** Sample offers have no page to visit, so they get no link. */
export function OfferLink({ offer }: { offer: Offer }) {
  const { catalogue } = useLocale().messages
  if (offer.source === 'demo') {
    return <span className="text-ink-soft">{catalogue.sampleOffer}</span>
  }
  return (
    <a
      href={offer.productUrl}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={textLink}
    >
      {catalogue.visit}
      <span className="sr-only"> {catalogue.newTab}</span>
    </a>
  )
}

export function OfferChecked({ offer }: { offer: Offer }) {
  const { locale, messages } = useLocale()
  const { catalogue } = messages
  return (
    <>
      {formatDate(offer.lastCheckedAt, locale)}{' '}
      {isStale(offer) && <Tag>{catalogue.outdated}</Tag>}
      <span className="block text-sm text-ink-soft">
        {offer.source === 'demo'
          ? catalogue.sample
          : offer.isVerified
            ? catalogue.verified
            : catalogue.unverified}
      </span>
    </>
  )
}

interface OfferTableProps {
  listing: Listing
  stores: ReadonlyMap<string, Store>
}

export function OfferTable({ listing, stores }: OfferTableProps) {
  const { locale, messages } = useLocale()
  const { catalogue } = messages
  const heads = [
    catalogue.store,
    catalogue.price,
    catalogue.stock,
    catalogue.checked,
  ]
  if (listing.offers.length === 0) {
    return <p className="mt-3 text-ink-soft">{catalogue.noOffers}</p>
  }
  return (
    <>
      {/* Each row becomes a block on small screens, so nothing scrolls away. */}
      <table role="table" className="mt-4 block w-full text-left sm:table">
        <thead role="rowgroup" className="sr-only sm:not-sr-only">
          <tr role="row" className="sm:border-b-2 sm:border-ink">
            {heads.map((head) => (
              <th
                key={head}
                role="columnheader"
                scope="col"
                className="py-3 pr-4 font-semibold"
              >
                {head}
              </th>
            ))}
            <th role="columnheader" scope="col">
              <span className="sr-only">{catalogue.visit}</span>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {listing.offers.map((offer) => (
            <tr
              key={offer.storeId}
              role="row"
              className="grid grid-cols-2 gap-x-4 border-b border-edge py-3 align-top sm:table-row *:sm:py-4 *:sm:pr-4"
            >
              <th role="rowheader" scope="row" className="font-semibold">
                {stores.get(offer.storeId)?.name ?? offer.storeId}
              </th>
              <td
                role="cell"
                className="text-right text-lg font-bold tabular-nums sm:text-left"
              >
                {formatPrice(offer.price, locale)}
                {offer === listing.lowest && (
                  <span className="block text-sm font-medium text-board">
                    {catalogue.lowest}
                  </span>
                )}
              </td>
              <td role="cell">{catalogue.availability[offer.availability]}</td>
              <td role="cell" className="text-right sm:text-left">
                <OfferChecked offer={offer} />
              </td>
              <td role="cell" className="col-span-2 sm:text-right">
                <OfferLink offer={offer} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-sm text-ink-soft">{catalogue.priceNote}</p>
    </>
  )
}
