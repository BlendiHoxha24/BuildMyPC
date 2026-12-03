import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { ChooseButton } from '@/components/catalogue/ChooseButton'
import { FitStatus } from '@/components/catalogue/FitStatus'
import { OfferTable } from '@/components/catalogue/OfferTable'
import { ProductImage } from '@/components/catalogue/ProductImage'
import { textLink } from '@/components/ui/buttonStyles'
import { MessagePage } from '@/components/ui/MessagePage'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { priceHistoryQuery } from '@/services/api/queries'
import { formatDate } from '@/utils/formatDate'
import { formatPrice } from '@/utils/formatPrice'
import { allSpecs } from '@/utils/partSpecs'

export function ProductPage() {
  const { locale, messages } = useLocale()
  const { builder, catalogue, parts, specs } = messages
  const { id = '' } = useParams()
  const { byId, stores } = useCatalogue()
  const history = useQuery(priceHistoryQuery(id)).data ?? []
  const listing = byId.get(id)

  if (!listing) {
    return (
      <MessagePage
        title={catalogue.notFound}
        body={catalogue.notFoundBody}
        link={{ to: '/components', label: catalogue.browse }}
      />
    )
  }
  const { product } = listing
  const facts = [
    { label: catalogue.brand, value: product.brand },
    { label: catalogue.partNumber, value: product.mpn },
    { label: catalogue.barcode, value: product.gtin },
    ...allSpecs(product, messages).map(({ ref, value }) => ({
      label: specs[ref],
      value: value ?? builder.unknownSpec,
    })),
  ].filter(({ value }) => value)

  return (
    <Page title={product.name} intro={parts[product.category]}>
      {product.isDemo && (
        <p className="mt-4">
          <Tag>{catalogue.demoNotice}</Tag>
        </p>
      )}
      <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-[18rem_1fr]">
        <div>
          <div className="max-w-60 md:max-w-none">
            <ProductImage product={product} />
          </div>
          <div className="my-5">
            <FitStatus product={product} />
          </div>
          <ChooseButton {...listing} />
        </div>
        <section aria-labelledby="offers">
          <h2 id="offers" className="text-2xl font-bold tracking-tight">
            {catalogue.offers}
          </h2>
          <OfferTable listing={listing} stores={stores} />
          {history.length > 1 && (
            <details className="mt-6">
              <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
                {catalogue.history}
              </summary>
              <ul>
                {history.map(({ storeId, price, recordedAt }) => (
                  <li
                    key={`${storeId}-${recordedAt}`}
                    className="flex max-w-md justify-between gap-4 py-1.5"
                  >
                    <span>{formatDate(recordedAt, locale)}</span>
                    <span>{stores.get(storeId)?.name ?? storeId}</span>
                    <span className="tabular-nums">
                      {formatPrice(price, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>
      <section aria-labelledby="specs" className="mt-14">
        <h2 id="specs" className="text-2xl font-bold tracking-tight">
          {catalogue.specs}
        </h2>
        <dl className="mt-4 grid gap-x-16 md:grid-cols-2">
          {facts.map(({ label, value }) => (
            <div
              key={label}
              className="grid grid-cols-2 gap-4 border-b border-edge py-3"
            >
              <dt className="text-ink-soft first-letter:uppercase">{label}</dt>
              <dd className="font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>
        {product.sourceUrl && (
          <a
            href={product.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className={`mt-3 ${textLink}`}
          >
            {catalogue.specSource}
            <span className="sr-only"> {catalogue.newTab}</span>
          </a>
        )}
      </section>
    </Page>
  )
}
