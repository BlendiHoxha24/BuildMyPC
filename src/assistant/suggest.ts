import { matchesPreference } from '@/catalogue/preferences'
import type { Listing } from '@/catalogue/view'
import { worstStatus } from '@/compatibility/engine'
import type { CompatibilityStatus } from '@/compatibility/types'
import { getTotal, previewPart, type Selection } from '@/state/selection'
import type { BuildRequirements } from '@/types/build'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'
import type { Priority, Usage } from '@/types/requirements'

type Weights = Record<ComponentCategory, number>

/**
 * A typical share of the budget for each part, in percent. These are rules of
 * thumb for dividing a budget, not a measure of performance.
 */
const SHARES: Record<Usage, Weights> = {
  // prettier-ignore
  gaming: { cpu: 18, motherboard: 11, ram: 9, gpu: 37, storage: 8, psu: 7, case: 6, cooler: 4 },
  // prettier-ignore
  programming: { cpu: 28, motherboard: 15, ram: 18, gpu: 8, storage: 14, psu: 7, case: 6, cooler: 4 },
  // prettier-ignore
  'video-editing': { cpu: 24, motherboard: 11, ram: 15, gpu: 26, storage: 10, psu: 6, case: 4, cooler: 4 },
  // prettier-ignore
  office: { cpu: 28, motherboard: 18, ram: 13, gpu: 5, storage: 14, psu: 9, case: 8, cooler: 5 },
  // prettier-ignore
  general: { cpu: 24, motherboard: 15, ram: 13, gpu: 17, storage: 12, psu: 8, case: 7, cooler: 4 },
}

const ADJUSTMENTS: Record<Priority, Partial<Weights>> = {
  balanced: {},
  performance: { cpu: 1.15, gpu: 1.15 },
  aesthetics: { case: 1.8, cooler: 1.4 },
}

const shareOf = (
  category: ComponentCategory,
  { usage, priority }: Pick<BuildRequirements, 'usage' | 'priority'>,
) => SHARES[usage][category] * (ADJUSTMENTS[priority][category] ?? 1)

/** Most builds need these; the graphics card can be built into the processor. */
export function isOptional(
  category: ComponentCategory,
  selection: Selection,
  usage: Usage,
): boolean {
  const cpu = selection.cpu?.product
  return (
    category === 'gpu' &&
    (usage === 'office' || usage === 'programming' || usage === 'general') &&
    cpu?.category === 'cpu' &&
    cpu.specs.integratedGraphics === true
  )
}

export interface Candidate {
  listing: Listing
  status: CompatibilityStatus | undefined
  isPreferred: boolean
  isAffordable: boolean
}

export interface SuggestionInput {
  listings: readonly Listing[]
  selection: Selection
  requirements: BuildRequirements
  category: ComponentCategory
}

/** What is sensible to spend on a part, given what is already chosen. */
export function targetPrice({
  listings,
  selection,
  requirements,
  category,
}: SuggestionInput): number {
  const others = COMPONENT_CATEGORIES.filter(
    (other) =>
      other !== category &&
      !selection[other] &&
      !isOptional(other, selection, requirements.usage),
  )
  const chosen = { ...selection, [category]: undefined }
  delete chosen[category]
  const left = requirements.budget - getTotal({ selection: chosen })
  const share = shareOf(category, requirements)
  const otherShares = others.reduce(
    (sum, other) => sum + shareOf(other, requirements),
    0,
  )
  // Enough must remain for the cheapest version of everything else.
  const reserve = others.reduce((sum, other) => {
    const prices = listings
      .filter(({ product }) => product.category === other)
      .flatMap(({ lowest }) => lowest?.price ?? [])
    return sum + (prices.length > 0 ? Math.min(...prices) : 0)
  }, 0)
  return Math.max(
    0,
    Math.min((left * share) / (share + otherShares), left - reserve),
  )
}

/**
 * Every part that could be suggested, best first. Incompatible parts are left
 * out. Among the rest, parts within the target price come first, then those
 * confirmed to fit, then the preferred brand, then the highest price. If nothing
 * is within the target, the cheapest wins.
 */
export function rankCandidates(input: SuggestionInput): Candidate[] {
  const { listings, selection, requirements, category } = input
  const target = targetPrice(input)
  const price = ({ listing }: Candidate) => listing.lowest?.price ?? Infinity
  return listings
    .filter(({ product }) => product.category === category)
    .map((listing) => ({
      listing,
      status: worstStatus(previewPart(selection, listing.product)),
      isPreferred: matchesPreference(listing.product, requirements),
      isAffordable: (listing.lowest?.price ?? Infinity) <= target,
    }))
    .filter(({ status }) => status !== 'incompatible')
    .sort((a, b) => {
      const flags = [
        // Nobody can act on a part that no store sells.
        (c: Candidate) => c.listing.lowest === undefined,
        (c: Candidate) => !c.isAffordable,
        (c: Candidate) => c.status === 'needs-verification',
        (c: Candidate) => !c.isPreferred,
      ]
      for (const flag of flags) {
        const difference = Number(flag(a)) - Number(flag(b))
        if (difference !== 0) return difference
      }
      return a.isAffordable ? price(b) - price(a) : price(a) - price(b)
    })
}

/** The next part to decide on, or undefined once the build is complete. */
export function nextCategory(
  selection: Selection,
  usage: Usage,
): ComponentCategory | undefined {
  return COMPONENT_CATEGORIES.find(
    (category) =>
      !selection[category] && !isOptional(category, selection, usage),
  )
}
