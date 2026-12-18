import type { Listing } from '@/catalogue/view'
import { ChooseButton } from '@/components/catalogue/ChooseButton'
import { FitStatus } from '@/components/catalogue/FitStatus'
import { HighlightedSpecs } from '@/components/catalogue/HighlightedSpecs'
import { ProductImage } from '@/components/catalogue/ProductImage'
import { textLink } from '@/components/ui/buttonStyles'
import { Tag } from '@/components/ui/Tag'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import { formatPrice } from '@/utils/formatPrice'
import { Link } from 'react-router'

interface PartOptionProps {
  listing: Listing
  isPreferred: boolean
}

export function PartOption({ listing, isPreferred }: PartOptionProps) {
  const { locale, messages } = useLocale()
  const { builder } = messages
  const { product, lowest } = listing
  const isChosen = useBuilderStore(
    ({ selection }) => selection[product.category]?.product.id === product.id,
  )
  return (
    <li
      className={`grid grid-cols-[4.5rem_1fr] gap-x-5 gap-y-3 border-b border-edge py-5 sm:grid-cols-[6rem_1fr_auto] ${isChosen ? '-mx-4 rounded-md bg-aluminium px-4' : ''}`}
    >
      <ProductImage product={product} />
      <div className="min-w-0">
        <h3 className="text-lg font-semibold break-words">
          {product.name}{' '}
          {product.isDemo && <Tag>{messages.catalogue.sample}</Tag>}
        </h3>
        <p className="text-sm text-ink-soft">{product.brand}</p>
        {isPreferred && (
          <p className="text-sm font-medium text-board">{builder.preferred}</p>
        )}
        <HighlightedSpecs product={product} />
        <div className="mt-3">
          <FitStatus product={product} />
        </div>
        <Link to={`/components/${product.id}`} className={textLink}>
          {builder.details}
          <span className="sr-only">: {product.name}</span>
        </Link>
      </div>
      <div className="col-start-2 flex items-center justify-between gap-4 sm:col-start-3 sm:flex-col sm:items-end sm:justify-start">
        <p className="text-lg font-bold tabular-nums">
          {lowest ? formatPrice(lowest.price, locale) : builder.noPrice}
        </p>
        <ChooseButton {...listing} />
      </div>
    </li>
  )
}
