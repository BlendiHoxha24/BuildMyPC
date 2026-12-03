import type { Product } from '@/catalogue/schemas'
import { useLocale } from '@/hooks/useLocale'
import { highlightedSpecs } from '@/utils/partSpecs'

export function HighlightedSpecs({ product }: { product: Product }) {
  const { messages } = useLocale()
  return (
    <dl className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {highlightedSpecs(product, messages).map(({ ref, value }) => (
        <div key={ref} className="flex gap-1.5">
          <dt className="text-ink-soft first-letter:uppercase">
            {messages.specs[ref]}
          </dt>
          <dd className="font-medium">
            {value ?? messages.builder.unknownSpec}
          </dd>
        </div>
      ))}
    </dl>
  )
}
