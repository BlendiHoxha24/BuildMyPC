import { useRef } from 'react'
import { matchesPreference } from '@/catalogue/preferences'
import { PartOption } from '@/components/builder/PartOption'
import { secondaryButton } from '@/components/ui/buttonStyles'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

interface PartPickerProps {
  category: ComponentCategory
  onNext: (category: ComponentCategory) => void
}

export function PartPicker({ category, onNext }: PartPickerProps) {
  const { messages } = useLocale()
  const { builder, parts } = messages
  const heading = useRef<HTMLHeadingElement>(null)
  const { selection, preferences } = useBuilderStore()

  const { listings } = useCatalogue()
  const options = listings
    .filter(({ product }) => product.category === category)
    .map((listing) => ({
      listing,
      isPreferred: matchesPreference(listing.product, preferences),
    }))
    .sort((a, b) => Number(b.isPreferred) - Number(a.isPreferred))

  const index = COMPONENT_CATEGORIES.indexOf(category)
  const next = [
    ...COMPONENT_CATEGORIES.slice(index + 1),
    ...COMPONENT_CATEGORIES.slice(0, index),
  ].find((other) => !selection[other])

  return (
    <section aria-labelledby="picker-heading">
      <h2
        id="picker-heading"
        ref={heading}
        tabIndex={-1}
        className="scroll-mt-44 text-2xl font-bold tracking-tight"
      >
        {parts[category]}
      </h2>
      {options.some(({ listing }) => listing.product.isDemo) && (
        <p className="mt-3">
          <Tag>{builder.demoNotice}</Tag>
        </p>
      )}
      {options.length === 0 && (
        <p className="mt-4 text-ink-soft">{builder.noOptions}</p>
      )}
      <ul className="mt-2">
        {options.map((option) => (
          <PartOption key={option.listing.product.id} {...option} />
        ))}
      </ul>
      {next && (
        <button
          type="button"
          className={`mt-6 ${secondaryButton}`}
          onClick={() => {
            onNext(next)
            heading.current?.focus()
          }}
        >
          {builder.next(parts[next])}
        </button>
      )}
    </section>
  )
}
