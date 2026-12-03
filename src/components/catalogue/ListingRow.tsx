import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Listing } from '@/catalogue/view'
import { HighlightedSpecs } from '@/components/catalogue/HighlightedSpecs'
import { ProductImage } from '@/components/catalogue/ProductImage'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { formatPrice } from '@/utils/formatPrice'

interface ListingRowProps {
  listing: Listing
  /** Extra controls under the price. */
  children?: ReactNode
}

export function ListingRow({ listing, children }: ListingRowProps) {
  const { locale, messages } = useLocale()
  const { catalogue } = messages
  const { product, lowest, offers } = listing
  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-3 border-b border-edge py-5 sm:grid-cols-[6rem_1fr_auto]">
      <ProductImage product={product} />
      <div className="min-w-0">
        <p className="text-sm text-ink-soft">
          {product.brand} {product.isDemo && <Tag>{catalogue.sample}</Tag>}
        </p>
        <h2 className="text-lg font-semibold break-words">
          <Link
            to={`/components/${product.id}`}
            className="inline-block py-1 underline-offset-4 hover:underline"
          >
            {product.name}
          </Link>
        </h2>
        <HighlightedSpecs product={product} />
      </div>
      <div className="col-start-2 flex flex-wrap items-center justify-between gap-x-4 sm:col-start-3 sm:flex-col sm:items-end sm:justify-start">
        {lowest ? (
          <p className="sm:text-right">
            <span className="text-lg font-bold tabular-nums">
              {formatPrice(lowest.price, locale)}
            </span>
            <span className="block text-sm text-ink-soft">
              {catalogue.storeCount(offers.length)}
            </span>
          </p>
        ) : (
          <p className="text-ink-soft">{catalogue.noPrice}</p>
        )}
        {children}
      </div>
    </li>
  )
}
