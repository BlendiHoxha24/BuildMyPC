import { useRef } from 'react'
import { demoOffers } from '@/catalogue/demoData'
import { demoProducts } from '@/catalogue/demoProducts'
import { findLowestOffer } from '@/catalogue/offers'
import { matchesPreference } from '@/catalogue/preferences'
import { PartOption } from '@/components/builder/PartOption'
import { secondaryButton } from '@/components/ui/buttonStyles'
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

  const options = demoProducts
    .filter((product) => product.category === category)
    .map((product) => ({
      product,
      price: findLowestOffer(demoOffers, product.id)?.price,
      isPreferred: matchesPreference(product, preferences),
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
      <p className="mt-3 w-fit rounded-sm bg-contact/30 px-2 py-1 text-sm font-medium">
        {builder.demoNotice}
      </p>
      <ul className="mt-2">
        {options.map((option) => (
          <PartOption key={option.product.id} {...option} />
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
