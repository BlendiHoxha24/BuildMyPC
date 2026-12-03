import type { Store } from '@/catalogue/schemas'
import type { CatalogueView, Listing } from '@/catalogue/view'
import type { CheckResult } from '@/compatibility/engine'
import { getCompatibility, getTotal, selectItems } from '@/state/builderStore'
import type { BuildItem } from '@/types/build'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'

export interface SummaryRow extends Listing {
  /** Where the lowest price is. */
  store: Store | undefined
}

export interface BuildSummary {
  name: string
  budget: number
  rows: SummaryRow[]
  total: number
  results: CheckResult[]
  missing: ComponentCategory[]
  removedCount: number
}

/** Everything a parts list shows, worked out from the current catalogue. */
export function summarize(
  { name, budget, items }: { name: string; budget: number; items: BuildItem[] },
  catalogue: CatalogueView,
): BuildSummary {
  const { selection, removedCount } = selectItems(items, catalogue)
  const rows = COMPONENT_CATEGORIES.flatMap((category) => {
    const listing = catalogue.byId.get(selection[category]?.product.id ?? '')
    const store = catalogue.stores.get(listing?.lowest?.storeId ?? '')
    return listing ? [{ ...listing, store }] : []
  })
  return {
    name,
    budget,
    rows,
    total: getTotal({ selection }),
    results: getCompatibility({ selection }),
    missing: COMPONENT_CATEGORIES.filter((category) => !selection[category]),
    removedCount,
  }
}
