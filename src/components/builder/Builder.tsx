import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { nextCategory } from '@/assistant/suggest'
import { BudgetBar } from '@/components/builder/BudgetBar'
import { BuilderBoard } from '@/components/builder/BuilderBoard'
import { CompatibilityReport } from '@/components/builder/CompatibilityReport'
import { PartPicker } from '@/components/builder/PartPicker'
import { Suggestion } from '@/components/builder/Suggestion'
import { RequirementsSummary } from '@/components/builder/RequirementsSummary'
import { SaveBuild } from '@/components/builds/SaveBuild'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import { getCompatibility } from '@/state/selection'
import type { ComponentCategory } from '@/types/component'

// Stable, so React calls it only when the heading appears.
const focusOnMount = (element: HTMLElement | null) => element?.focus()

interface BuilderProps {
  onEdit: () => void
  onRestart: () => void
}

export function Builder({ onEdit, onRestart }: BuilderProps) {
  const { builder, builds, summary } = useLocale().messages
  const catalogue = useCatalogue()
  const [category, setCategory] = useState<ComponentCategory>('cpu')
  const { selection, budget, usage, preferences } = useBuilderStore()
  const removedCount = useBuilderStore((state) => state.removedCount)
  const refresh = useBuilderStore((state) => state.refresh)
  // Chosen parts are kept in this browser, so their data may have changed.
  useEffect(() => refresh(catalogue), [refresh, catalogue])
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
        <div className="mt-8 flex flex-wrap items-end gap-3">
          <SaveBuild />
          <Link to="/build/summary" className={secondaryButton}>
            {summary.open}
          </Link>
        </div>
        {removedCount > 0 && (
          <p className="mt-4 font-medium text-verify">
            {builds.removedParts(removedCount)}
          </p>
        )}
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
          {budget !== null && usage !== null && (
            <Suggestion
              category={category}
              requirements={{ budget, usage, ...preferences }}
              onCategory={setCategory}
              onAccept={() => {
                const { selection } = useBuilderStore.getState()
                const next = nextCategory(selection, usage)
                if (next) setCategory(next)
              }}
            />
          )}
          <PartPicker category={category} onNext={setCategory} />
        </div>
        <CompatibilityReport results={results} />
      </div>
    </>
  )
}
