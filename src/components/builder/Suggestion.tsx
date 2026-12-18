import { useRef, useState } from 'react'
import { Link } from 'react-router'
import {
  isOptional,
  nextCategory,
  rankCandidates,
  targetPrice,
} from '@/assistant/suggest'
import { AssistantChat } from '@/components/builder/AssistantChat'
import { FitStatus } from '@/components/catalogue/FitStatus'
import { HighlightedSpecs } from '@/components/catalogue/HighlightedSpecs'
import { ProductImage } from '@/components/catalogue/ProductImage'
import {
  primaryButton,
  secondaryButton,
  textLink,
} from '@/components/ui/buttonStyles'
import { Tag } from '@/components/ui/Tag'
import { useCatalogue } from '@/hooks/useCatalogue'
import { useLocale } from '@/hooks/useLocale'
import { useBuilderStore } from '@/state/builderStore'
import type { BuildRequirements } from '@/types/build'
import type { ComponentCategory } from '@/types/component'
import { formatPrice } from '@/utils/formatPrice'

interface SuggestionProps {
  category: ComponentCategory
  requirements: BuildRequirements
  onCategory: (category: ComponentCategory) => void
  onAccept: () => void
}

/** One part at a time, to accept or turn down. */
export function Suggestion({
  category,
  requirements,
  onCategory,
  onAccept,
}: SuggestionProps) {
  const { locale, messages } = useLocale()
  const {
    assistant: text,
    builder,
    catalogue: words,
    parts,
    summary,
  } = messages
  const { listings, byId } = useCatalogue()
  const selection = useBuilderStore((state) => state.selection)
  const selectPart = useBuilderStore((state) => state.selectPart)
  const [rejected, setRejected] = useState<string[]>([])
  const [proposedId, setProposedId] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  const input = { listings, selection, requirements, category }
  const proposal = byId.get(proposedId ?? '')
  const isProposed = proposal?.product.category === category
  const chosen = selection[category]?.product.id
  const ranked = rankCandidates(input)
  const candidates = ranked.map(({ listing }) => listing)
  const listing = isProposed
    ? proposal
    : candidates.find(
        ({ product }) =>
          product.id !== chosen && !rejected.includes(product.id),
      )
  const target = targetPrice(input)
  const isPreferred = ranked.some(
    (candidate) => candidate.isPreferred && candidate.listing === listing,
  )
  const next = nextCategory(selection, requirements.usage)
  const isVisible = isProposed || !chosen

  function explainChoice(price: number | undefined) {
    if (price === undefined) return text.noPrice
    const limit = formatPrice(Math.floor(target), locale)
    return price <= target ? text.withinTarget(limit) : text.aboveTarget(limit)
  }

  return (
    <section
      aria-labelledby="suggestion"
      className="mb-12 space-y-6 rounded-md border-2 border-board p-5 sm:p-6"
    >
      {isVisible && (
        <div aria-live="polite">
          <h2
            id="suggestion"
            ref={heading}
            tabIndex={-1}
            className="scroll-mt-44 text-xl font-bold tracking-tight"
          >
            {text.heading(parts[category])}
          </h2>
          {isOptional(category, selection, requirements.usage) && (
            <p className="mt-2">{text.optional}</p>
          )}
          {listing ? (
            <>
              <div className="mt-3 flex items-start gap-4">
                <ProductImage
                  product={listing.product}
                  className="w-16 sm:w-20"
                />
                <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-x-5 gap-y-1">
                  <h3 className="text-lg font-semibold break-words">
                    {listing.product.name}{' '}
                    {listing.product.isDemo && <Tag>{words.sample}</Tag>}
                  </h3>
                  <p className="text-lg font-bold tabular-nums">
                    {listing.lowest
                      ? formatPrice(listing.lowest.price, locale)
                      : builder.noPrice}
                  </p>
                </div>
              </div>
              <HighlightedSpecs product={listing.product} />
              <div className="mt-3">
                <FitStatus product={listing.product} />
              </div>
              <p className="mt-3">
                {!isProposed && explainChoice(listing.lowest?.price)}{' '}
                {isPreferred && text.preferred}
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                {isProposed ? text.byAi : text.byRules}
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  className={primaryButton}
                  onClick={() => {
                    selectPart(listing.product, listing.lowest?.price)
                    setProposedId(null)
                    onAccept()
                    heading.current?.focus()
                  }}
                >
                  {text.accept}
                  <span className="sr-only">: {listing.product.name}</span>
                </button>
                <button
                  type="button"
                  className={secondaryButton}
                  onClick={() => {
                    setRejected([...rejected, listing.product.id])
                    setProposedId(null)
                  }}
                >
                  {text.another}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="mt-3">{text.none}</p>
              {candidates.length > 0 && (
                <button
                  type="button"
                  className={textLink}
                  onClick={() => setRejected([])}
                >
                  {text.startAgain}
                </button>
              )}
            </>
          )}
        </div>
      )}
      {!isVisible && (
        <div>
          <h2
            id="suggestion"
            ref={heading}
            tabIndex={-1}
            className="scroll-mt-44 text-xl font-bold tracking-tight"
          >
            {next ? text.chosen(parts[category]) : summary.title}
          </h2>
          {next ? (
            <button
              type="button"
              className={textLink}
              onClick={() => onCategory(next)}
            >
              {text.continue(parts[next])}
            </button>
          ) : (
            <>
              <p className="mt-2">{text.complete}</p>
              <Link to="/build/summary" className={textLink}>
                {summary.open}
              </Link>
            </>
          )}
        </div>
      )}
      <AssistantChat
        category={category}
        requirements={requirements}
        rejected={rejected}
        onPropose={(productId) => {
          const product = byId.get(productId)?.product
          if (!product) return
          setProposedId(productId)
          onCategory(product.category)
        }}
      />
    </section>
  )
}
