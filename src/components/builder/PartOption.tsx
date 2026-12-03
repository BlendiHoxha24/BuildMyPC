import type { Product } from '@/catalogue/schemas'
import { worstStatus } from '@/compatibility/engine'
import { primaryButton, secondaryButton } from '@/components/ui/buttonStyles'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useLocale } from '@/hooks/useLocale'
import { previewPart, useBuilderStore } from '@/state/builderStore'
import { explain } from '@/utils/explain'
import { formatPrice } from '@/utils/formatPrice'
import { highlightedSpecs } from '@/utils/partSpecs'

interface PartOptionProps {
  product: Product
  price: number | undefined
  isPreferred: boolean
}

export function PartOption({ product, price, isPreferred }: PartOptionProps) {
  const { locale, messages } = useLocale()
  const { builder } = messages
  const { selection, selectPart, removePart } = useBuilderStore()
  const current = selection[product.category]?.product.id
  const isChosen = current === product.id

  const results = previewPart(selection, product)
  const status = worstStatus(results)
  const mainResult = results.find((result) => result.status === status)

  return (
    <li
      className={`grid gap-x-5 gap-y-3 border-b border-edge py-5 sm:grid-cols-[1fr_auto] ${isChosen ? '-mx-4 rounded-md bg-aluminium px-4' : ''}`}
    >
      <div>
        <h3 className="text-lg font-semibold">{product.name}</h3>
        {isPreferred && (
          <p className="text-sm font-medium text-board">{builder.preferred}</p>
        )}
        <dl className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {highlightedSpecs(product).map(({ ref, value }) => (
            <div key={ref} className="flex gap-1.5">
              <dt className="text-ink-soft first-letter:uppercase">
                {messages.specs[ref]}
              </dt>
              <dd className="font-medium">{value ?? builder.unknownSpec}</dd>
            </div>
          ))}
        </dl>
        {status && mainResult && (
          <div className="mt-3 flex gap-2 text-sm">
            <StatusIcon status={status} />
            <p>
              <span className="font-semibold">{messages.statuses[status]}</span>
              {status !== 'compatible' && (
                <span className="block text-ink-soft">
                  {explain(mainResult, messages)}
                </span>
              )}
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-start">
        <p className="text-lg font-bold tabular-nums">
          {price === undefined ? builder.noPrice : formatPrice(price, locale)}
        </p>
        <button
          type="button"
          onClick={() =>
            isChosen ? removePart(product.category) : selectPart(product, price)
          }
          className={isChosen ? secondaryButton : primaryButton}
        >
          {isChosen
            ? builder.remove
            : current
              ? builder.replace
              : builder.choose}
          <span className="sr-only">: {product.name}</span>
        </button>
      </div>
    </li>
  )
}
