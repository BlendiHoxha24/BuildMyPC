import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { MAX_COMPARED } from '@/catalogue/search'
import type { Listing } from '@/catalogue/view'
import { ChooseButton } from '@/components/catalogue/ChooseButton'
import { FitStatus } from '@/components/catalogue/FitStatus'
import { OfferChecked, OfferLink } from '@/components/catalogue/OfferTable'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'

import { useBuilderStore } from '@/state/builderStore'
import { COMPONENT_CATEGORIES } from '@/types/component'
import { formatPrice } from '@/utils/formatPrice'
import { allSpecs } from '@/utils/partSpecs'

export function ComparePage() {
  const { locale, messages } = useLocale()
  const { builder, catalogue, specs } = messages
  const { byId, stores } = useCatalogue()
  const [params] = useSearchParams()
  const selection = useBuilderStore((state) => state.selection)
  const ids = new Set(params.get('ids')?.split(','))
  const all = [...ids].flatMap((id) => byId.get(id) ?? [])
  // Only parts of one kind have the same specifications to compare.
  const category = all[0]?.product.category
  const listings = all
    .filter(({ product }) => product.category === category)
    .slice(0, MAX_COMPARED)

  if (!category) {
    return (
      <Page title={catalogue.compareTitle} intro={catalogue.compareEmpty}>
        <p className="mt-8">
          <ButtonLink to="/components">{catalogue.browse}</ButtonLink>
        </p>
      </Page>
    )
  }

  const hasOtherParts = COMPONENT_CATEGORIES.some(
    (other) => other !== category && selection[other],
  )
  const specRows = listings.map(({ product }) => allSpecs(product, messages))
  const rows: {
    label: string
    cell: (listing: Listing, i: number) => ReactNode
  }[] = [
    {
      label: catalogue.offers,
      cell: ({ offers, lowest }) =>
        offers.length === 0
          ? catalogue.noPrice
          : offers.map((offer) => (
              <div
                key={offer.storeId}
                className="border-b border-edge py-3 first:pt-0 last:border-0"
              >
                <p className="text-lg font-bold tabular-nums">
                  {formatPrice(offer.price, locale)}{' '}
                  {offer === lowest && <Tag>{catalogue.lowest}</Tag>}
                </p>
                <p>{stores.get(offer.storeId)?.name ?? offer.storeId}</p>
                <p className="text-sm">
                  {catalogue.availability[offer.availability]}
                </p>
                <p className="text-sm">
                  <OfferChecked offer={offer} />
                </p>
                <OfferLink offer={offer} />
              </div>
            )),
    },
    {
      label: catalogue.fit,
      cell: ({ product }) =>
        hasOtherParts ? <FitStatus product={product} /> : catalogue.fitEmpty,
    },
    { label: catalogue.brand, cell: ({ product }) => product.brand },
    {
      label: catalogue.partNumber,
      cell: ({ product }) => product.mpn ?? builder.unknownSpec,
    },
    ...(specRows[0] ?? []).map(({ ref }, row) => ({
      label: specs[ref],
      cell: (_: Listing, column: number) =>
        specRows[column]?.[row]?.value ?? builder.unknownSpec,
    })),
  ]

  return (
    <Page title={catalogue.compareTitle} intro={catalogue.priceNote}>
      {/* Focusable, so the table can be scrolled with the keyboard. Positioned,
          so that the labels for screen readers scroll with it. */}
      <div
        role="region"
        aria-label={catalogue.compareTitle}
        tabIndex={0}
        className="relative mt-8 overflow-x-auto"
      >
        <table className="w-full min-w-max text-left">
          <thead>
            <tr className="border-b-2 border-ink align-bottom">
              <td />
              {listings.map((listing) => (
                <th
                  key={listing.product.id}
                  scope="col"
                  className="w-64 max-w-64 py-4 pr-6"
                >
                  <Link
                    to={`/components/${listing.product.id}`}
                    className="mb-3 inline-block text-lg font-semibold underline-offset-4 hover:underline"
                  >
                    {listing.product.name}
                  </Link>
                  {listing.product.isDemo && (
                    <p className="mb-3">
                      <Tag>{catalogue.sample}</Tag>
                    </p>
                  )}
                  <ChooseButton {...listing} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, cell }) => (
              <tr key={label} className="border-b border-edge align-top">
                <th
                  scope="row"
                  className="w-40 max-w-40 py-3 pr-4 font-normal text-ink-soft first-letter:uppercase"
                >
                  {label}
                </th>
                {listings.map((listing, column) => (
                  <td
                    key={listing.product.id}
                    className="w-64 max-w-64 py-3 pr-6 break-words"
                  >
                    {cell(listing, column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Page>
  )
}
