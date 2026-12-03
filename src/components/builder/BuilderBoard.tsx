import { worstStatus, type CheckResult } from '@/compatibility/engine'
import type { CompatibilityStatus } from '@/compatibility/types'
import { PartsBoard } from '@/components/board/PartsBoard'
import { StatusIcon } from '@/components/ui/StatusIcon'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import type { ComponentCategory } from '@/types/component'

// Dash patterns keep the three results distinguishable without colour.
const TRACE_CLASSES: Record<CompatibilityStatus, string> = {
  compatible: 'stroke-silkscreen',
  'needs-verification': 'stroke-contact [stroke-dasharray:9_5]',
  incompatible: 'stroke-[#ff8d7e] [stroke-dasharray:3_4]',
}

interface BuilderBoardProps {
  active: ComponentCategory
  onSelect: (part: ComponentCategory) => void
  results: CheckResult[]
}

/** The current build: which parts are chosen and how they get along. */
export function BuilderBoard({ active, onSelect, results }: BuilderBoardProps) {
  const { builder, statuses } = useLocale().messages
  const selection = useBuilderStore((state) => state.selection)

  return (
    <PartsBoard
      active={active}
      onSelect={onSelect}
      slotClass={(part) =>
        selection[part]
          ? 'border-silkscreen bg-board-deep text-silkscreen'
          : 'border-dashed border-trace bg-board text-silkscreen hover:border-silkscreen'
      }
      traceClass={(parts) => {
        const status = worstStatus(results, ...parts)
        return status ? TRACE_CLASSES[status] : 'stroke-trace/50'
      }}
      renderSlot={(part) => {
        const status = worstStatus(results, part)
        return (
          <>
            <span className="sr-only">
              , {selection[part] ? builder.chosen : builder.notChosen}
              {status && `, ${statuses[status]}`}
            </span>
            {status && (
              <span className="absolute -top-2 -right-2">
                <StatusIcon status={status} />
              </span>
            )}
          </>
        )
      }}
    />
  )
}
