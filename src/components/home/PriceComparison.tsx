import { useQuery } from '@tanstack/react-query'
import { findLowestOffer } from '@/catalogue/offers'
import { PriceCell } from '@/components/home/PriceCell'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { catalogueViewQuery } from '@/services/api/queries'
import { formatPrice } from '@/utils/formatPrice'
import type { ComponentCategory } from '@/types/component'

const SHOWN: ComponentCategory[] = ['cpu', 'motherboard', 'gpu', 'psu']
const MAX_STORES = 3

export function PriceComparison() {
  const { locale, messages } = useLocale()
  const { prices } = messages
  const { data } = useQuery(catalogueViewQuery)
  if (!data) return null

  // The most widely sold part of each kind.
  const shown = SHOWN.flatMap((category) => {
    const listings = data.listings.filter(
      ({ product, lowest }) => product.category === category && lowest,
    )
    return listings
      .sort((a, b) => b.offers.length - a.offers.length)
      .slice(0, 1)
  })
  const shownIds = new Set(
    shown.flatMap(({ offers }) => offers.map(({ storeId }) => storeId)),
  )
  const stores = [...data.stores.values()]
    .filter(({ id }) => shownIds.has(id))
    .slice(0, MAX_STORES)
  if (stores.length < 2) return null

  const rows = shown.map(({ product, offers }) => {
    const visible = offers.filter((o) => stores.some((s) => s.id === o.storeId))
    const lowest = findLowestOffer(visible, product.id)
    return { product, offers: visible, lowest }
  })
  const total = rows.reduce((sum, { lowest }) => sum + (lowest?.price ?? 0), 0)

  return (
    <section className="border-t border-edge">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <h2 className="max-w-[24ch] text-3xl font-bold tracking-tight">
          {prices.heading}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{prices.body}</p>
        {data.hasDemoData && (
          <p className="mt-10">
            <Tag>{prices.demoNotice}</Tag>
          </p>
        )}
        <table
          aria-label={prices.heading}
          className="mt-4 w-full text-left text-sm tabular-nums sm:text-base"
        >
          <thead className="border-b-2 border-ink">
            <tr>
              <th scope="col" className="py-3 pr-2 font-semibold">
                {prices.part}
              </th>
              {stores.map((store) => (
                <th
                  key={store.id}
                  scope="col"
                  className="py-3 pl-2 text-right font-semibold"
                >
                  {store.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ product, offers, lowest }) => (
              <tr key={product.id} className="border-b border-edge">
                <th scope="row" className="py-4 pr-2 font-medium">
                  {product.name}
                </th>
                {stores.map((store) => {
                  const offer = offers.find((o) => o.storeId === store.id)
                  return (
                    <PriceCell
                      key={store.id}
                      offer={offer}
                      isLowest={offer !== undefined && offer === lowest}
                    />
                  )
                })}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="py-5 pr-2 font-semibold">
                {prices.total}
              </th>
              <td
                colSpan={stores.length}
                className="py-5 pl-2 text-right text-2xl font-bold"
              >
                {formatPrice(total, locale)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
