import type { Product } from '@/catalogue/schemas'
import { worstStatus } from '@/compatibility/engine'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import { previewPart } from '@/state/selection'
import { explain } from '@/utils/explain'

/** Whether a product fits the current build, and why. Empty if nothing applies. */
export function FitStatus({ product }: { product: Product }) {
  const { messages } = useLocale()
  const selection = useBuilderStore((state) => state.selection)
  const results = previewPart(selection, product)
  const status = worstStatus(results)
  const main = results.find((result) => result.status === status)
  if (!status || !main) return null
  return (
    <div className="flex gap-2 text-sm">
      <StatusIcon status={status} />
      <p>
        <span className="font-semibold">{messages.statuses[status]}</span>
        {status !== 'compatible' && (
          <span className="block text-ink-soft">{explain(main, messages)}</span>
        )}
      </p>
    </div>
  )
}
