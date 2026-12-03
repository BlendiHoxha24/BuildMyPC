import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import { getRemaining, getTotal } from '@/state/selection'
import { formatPrice } from '@/utils/formatPrice'

export function BudgetBar() {
  const { locale, messages } = useLocale()
  const { builder } = messages
  const budget = useBuilderStore((state) => state.budget)
  const total = useBuilderStore(getTotal)
  const remaining = useBuilderStore(getRemaining)
  const unpriced = useBuilderStore(
    ({ selection }) =>
      Object.values(selection).filter(({ price }) => price === undefined)
        .length,
  )
  const isOver = remaining !== null && remaining < 0

  const figures = [
    { label: builder.budget, value: budget },
    { label: builder.total, value: total },
    {
      label: isOver ? builder.overBudget : builder.remaining,
      value: remaining === null ? null : Math.abs(remaining),
      className: isOver ? 'text-incompatible' : 'text-compatible',
    },
  ]

  return (
    <div className="sticky top-16 z-5 border-y border-edge bg-white">
      <dl className="mx-auto flex max-w-6xl flex-wrap items-baseline gap-x-6 gap-y-1 px-5 py-3 sm:gap-x-12 sm:px-8">
        {figures.map(({ label, value, className = '' }) => (
          <div key={label} className={className}>
            <dt className="text-sm">{label}</dt>
            <dd className="text-lg font-bold tabular-nums sm:text-2xl">
              {value === null ? '' : formatPrice(value, locale)}
            </dd>
          </div>
        ))}
        {unpriced > 0 && (
          <div className="text-sm font-medium text-verify">
            <dt className="sr-only">{builder.noPrice}</dt>
            <dd>{builder.unpriced(unpriced)}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}
