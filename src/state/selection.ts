import type { Product } from '@/catalogue/schemas'
import type { CatalogueView } from '@/catalogue/view'
import { checkBuild, type CheckResult } from '@/compatibility/engine'
import type { BuildSpecs } from '@/compatibility/types'
import type { BuildItem } from '@/types/build'
import type { ComponentCategory } from '@/types/component'

export interface SelectedPart {
  product: Product
  /** Lowest price in EUR, refreshed whenever the catalogue is loaded. */
  price?: number
}

export type Selection = Partial<Record<ComponentCategory, SelectedPart>>

/** Looks the parts up again. Parts that are gone are counted, never guessed. */
export function selectItems(
  items: readonly BuildItem[],
  { byId }: Pick<CatalogueView, 'byId'>,
) {
  const listings = items.flatMap(({ productId }) => byId.get(productId) ?? [])
  const selection: Selection = Object.fromEntries(
    listings.map(({ product, lowest }) => [
      product.category,
      { product, price: lowest?.price },
    ]),
  )
  return { selection, removedCount: items.length - listings.length }
}

export const itemsOf = (selection: Selection): BuildItem[] =>
  Object.values(selection).map(({ product, price }) => ({
    productId: product.id,
    price,
  }))

const toCents = (euros: number) => Math.round(euros * 100)

/** Sum of known prices. Parts without a price count as zero. */
export function getTotal({ selection }: { selection: Selection }) {
  return (
    Object.values(selection).reduce(
      (sum, { price }) => sum + toCents(price ?? 0),
      0,
    ) / 100
  )
}

/** Negative when over budget, null when no budget has been set. */
export function getRemaining(state: {
  budget: number | null
  selection: Selection
}) {
  if (state.budget === null) return null
  return (toCents(state.budget) - toCents(getTotal(state))) / 100
}

export function getCompatibility({
  selection,
}: {
  selection: Selection
}): CheckResult[] {
  // selectPart files each product under its own category, so specs line up.
  const specs = Object.fromEntries(
    Object.values(selection).map(({ product }) => [
      product.category,
      product.specs,
    ]),
  ) as BuildSpecs
  return checkBuild(specs)
}

/** The results involving `product` if it were chosen now. */
export function previewPart(
  selection: Selection,
  product: Product,
): CheckResult[] {
  return getCompatibility({
    selection: { ...selection, [product.category]: { product } },
  }).filter((result) => result.parts.includes(product.category))
}
