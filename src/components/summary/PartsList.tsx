import type { ReactNode } from 'react'
import { HighlightedSpecs } from '@/components/catalogue/HighlightedSpecs'
import { OfferLink } from '@/components/catalogue/OfferTable'
import { ProductImage } from '@/components/catalogue/ProductImage'
import { CompatibilityReport } from '@/components/builder/CompatibilityReport'
import { DownloadPdf } from '@/components/summary/DownloadPdf'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { Page } from '@/components/ui/Page'
import { Tag } from '@/components/ui/Tag'
import { isStale } from '@/catalogue/offers'
import { useLocale } from '@/hooks/useLocale'
import type { BuildSummary } from '@/state/buildSummary'
import { formatDate } from '@/utils/formatDate'
import { formatPrice } from '@/utils/formatPrice'

interface PartsListProps {
  summary: BuildSummary
  intro?: string
  /** Links shown beside the download and print buttons. */
  actions?: ReactNode
  children?: ReactNode
}

/** A finished build, ready to read, print or take to the stores. */
export function PartsList({
  summary,
  intro,
  actions,
  children,
}: PartsListProps) {
  const { locale, messages } = useLocale()
  const { builder, builds, catalogue, parts, summary: text } = messages
  const { name, budget, rows, total, results, missing, removedCount } = summary
  const difference = budget - total
  const unpriced = rows.filter(({ lowest }) => !lowest).length

  return (
    <Page title={name} intro={intro}>
      {rows.some(({ product }) => product.isDemo) && (
        <p className="mt-5">
          <Tag>{text.demoNotice}</Tag>
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        {actions}
        {rows.length > 0 && (
          <>
            <DownloadPdf summary={summary} />
            <button
              type="button"
              className={secondaryButton}
              onClick={() => window.print()}
            >
              {text.print}
            </button>
          </>
        )}
      </div>
      {removedCount > 0 && (
        <p className="mt-6 font-medium text-verify">
          {builds.removedParts(removedCount)}
        </p>
      )}

      {rows.length === 0 ? (
        <p className="mt-10 text-lg">{text.empty}</p>
      ) : (
        <ul className="mt-10 border-t-2 border-ink">
          {rows.map(({ product, lowest, store }) => (
            <li
              key={product.id}
              className="grid gap-x-6 gap-y-1 border-b border-edge py-5 sm:grid-cols-[9rem_1fr_auto] print:break-inside-avoid"
            >
              <p className="text-ink-soft">{parts[product.category]}</p>
              <div className="flex min-w-0 gap-4">
                <ProductImage
                  product={product}
                  className="w-14 sm:w-16 print:hidden"
                />
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold break-words">
                    {product.name}{' '}
                    {product.isDemo && <Tag>{catalogue.sample}</Tag>}
                  </h2>
                  <p className="text-sm text-ink-soft">
                    {[product.brand, product.mpn].filter(Boolean).join(', ')}
                  </p>
                  <HighlightedSpecs product={product} />
                </div>
              </div>
              <div className="sm:text-right">
                {lowest ? (
                  <>
                    <p className="text-lg font-bold tabular-nums">
                      {formatPrice(lowest.price, locale)}
                    </p>
                    <p>{store?.name}</p>
                    <p className="text-sm text-ink-soft">
                      {text.checkedOn(formatDate(lowest.lastCheckedAt, locale))}{' '}
                      {isStale(lowest) && <Tag>{catalogue.outdated}</Tag>}
                    </p>
                    <OfferLink offer={lowest} />
                  </>
                ) : (
                  <p className="text-ink-soft">{catalogue.noPrice}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <dl className="mt-6 ml-auto max-w-sm space-y-2">
        {[
          { label: text.budget, value: budget },
          { label: text.total, value: total },
          {
            label: difference < 0 ? builder.overBudget : builder.remaining,
            value: Math.abs(difference),
          },
        ].map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-6">
            <dt>{label}</dt>
            <dd className="text-lg font-bold tabular-nums">
              {formatPrice(value, locale)}
            </dd>
          </div>
        ))}
        <div className="text-sm text-ink-soft">
          <dt className="sr-only">{text.total}</dt>
          <dd>
            {text.totalNote} {unpriced > 0 && `${builder.unpriced(unpriced)}.`}
          </dd>
        </div>
      </dl>

      {missing.length > 0 && rows.length > 0 && (
        <p className="mt-8">
          <span className="font-semibold">{text.missing}:</span>{' '}
          {missing.map((category) => parts[category]).join(', ')}
        </p>
      )}
      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <CompatibilityReport results={results} />
        {children}
      </div>
    </Page>
  )
}
