import { demoOffers, demoStores } from '@/catalogue/demoData'
import { demoProducts } from '@/catalogue/demoProducts'
import { findLowestOffer } from '@/catalogue/offers'
import { PriceCell } from '@/components/home/PriceCell'
import { useLocale } from '@/hooks/useLocale'
import { formatPrice } from '@/utils/formatPrice'

const SHOWN = ['demo-cpu', 'demo-board', 'demo-gpu', 'demo-psu']
const products = demoProducts.filter(({ id }) => SHOWN.includes(id))

export function PriceComparison() {
  const { locale, messages } = useLocale()
  const { prices } = messages
  const rows = products.map((product) => ({
    product,
    lowest: findLowestOffer(demoOffers, product.id),
  }))
  const total = rows.reduce((sum, { lowest }) => sum + (lowest?.price ?? 0), 0)

  return (
    <section className="border-t border-edge">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
        <h2 className="max-w-[24ch] text-3xl font-bold tracking-tight">
          {prices.heading}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{prices.body}</p>
        <p className="mt-10 w-fit rounded-sm bg-contact/30 px-2 py-1 text-sm font-medium">
          {prices.demoNotice}
        </p>
        <table
          aria-label={prices.heading}
          className="mt-4 w-full text-left text-sm tabular-nums sm:text-base"
        >
          <thead className="border-b-2 border-ink">
            <tr>
              <th scope="col" className="py-3 pr-2 font-semibold">
                {prices.part}
              </th>
              {demoStores.map((store) => (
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
            {rows.map(({ product, lowest }) => (
              <tr key={product.id} className="border-b border-edge">
                <th scope="row" className="py-4 pr-2 font-medium">
                  {product.name}
                </th>
                {demoStores.map((store) => {
                  const offer = demoOffers.find(
                    (o) => o.productId === product.id && o.storeId === store.id,
                  )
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
                colSpan={demoStores.length}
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
