import { useState } from 'react'
import { BudgetBar } from '@/components/builder/BudgetBar'
import { BuilderBoard } from '@/components/builder/BuilderBoard'
import { CompatibilityReport } from '@/components/builder/CompatibilityReport'
import { PartPicker } from '@/components/builder/PartPicker'
import { RequirementsSummary } from '@/components/builder/RequirementsSummary'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { useLocale } from '@/hooks/useLocale'
import { getCompatibility, useBuilderStore } from '@/state/builderStore'
import type { ComponentCategory } from '@/types/component'

// Stable, so React calls it only when the heading appears.
const focusOnMount = (element: HTMLElement | null) => element?.focus()

interface BuilderProps {
  onEdit: () => void
  onRestart: () => void
}

export function Builder({ onEdit, onRestart }: BuilderProps) {
  const { builder } = useLocale().messages
  const [category, setCategory] = useState<ComponentCategory>('cpu')
  const selection = useBuilderStore((state) => state.selection)
  const results = getCompatibility({ selection })

  return (
    <>
      <title>{`${builder.title} | BuildMyPC`}</title>
      <div className="mx-auto max-w-6xl px-5 pt-10 pb-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1
            ref={focusOnMount}
            tabIndex={-1}
            className="scroll-mt-28 text-4xl font-bold tracking-tight"
          >
            {builder.title}
          </h1>
          <div className="flex gap-3">
            <button type="button" className={secondaryButton} onClick={onEdit}>
              {builder.edit}
            </button>
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                if (window.confirm(builder.confirmRestart)) onRestart()
              }}
            >
              {builder.restart}
            </button>
          </div>
        </div>
        <RequirementsSummary />
      </div>
      <BudgetBar />
      {/* On wide screens the picker sits beside the board and the report. */}
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-10 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <BuilderBoard
          active={category}
          onSelect={setCategory}
          results={results}
        />
        <div className="lg:row-span-2">
          <PartPicker category={category} onNext={setCategory} />
        </div>
        <CompatibilityReport results={results} />
      </div>
    </>
  )
}
