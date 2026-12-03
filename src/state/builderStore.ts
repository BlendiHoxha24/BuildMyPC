import { create } from 'zustand'
import type { Product } from '@/catalogue/schemas'
import { checkBuild, type CheckResult } from '@/compatibility/engine'
import type { BuildSpecs } from '@/compatibility/types'
import type { ComponentCategory } from '@/types/component'
import type { Preferences, Usage } from '@/types/requirements'

export interface SelectedPart {
  product: Product
  /** Lowest known price in EUR when the part was chosen. */
  price?: number
}

export type Selection = Partial<Record<ComponentCategory, SelectedPart>>

interface BuilderState {
  budget: number | null
  usage: Usage | null
  preferences: Preferences
  selection: Selection
}

interface BuilderActions {
  setBudget: (budget: number) => void
  setUsage: (usage: Usage) => void
  setPreferences: (preferences: Preferences) => void
  /** Adds the part, replacing any other part in its category. */
  selectPart: (product: Product, price?: number) => void
  removePart: (category: ComponentCategory) => void
  reset: () => void
}

const initialState: BuilderState = {
  budget: null,
  usage: null,
  preferences: {
    cpuPlatform: 'any',
    gpuBrand: 'any',
    priority: 'balanced',
    software: '',
    notes: '',
  },
  selection: {},
}

export const useBuilderStore = create<BuilderState & BuilderActions>()(
  (set) => ({
    ...initialState,
    setBudget: (budget) => set({ budget }),
    setUsage: (usage) => set({ usage }),
    setPreferences: (preferences) => set({ preferences }),
    selectPart: (product, price) =>
      set(({ selection }) => ({
        selection: { ...selection, [product.category]: { product, price } },
      })),
    removePart: (category) =>
      set(({ selection }) => {
        const rest = { ...selection }
        delete rest[category]
        return { selection: rest }
      }),
    reset: () => set(initialState),
  }),
)

const toCents = (euros: number) => Math.round(euros * 100)

/** Sum of known prices. Parts without a price count as zero. */
export function getTotal({ selection }: Pick<BuilderState, 'selection'>) {
  return (
    Object.values(selection).reduce(
      (sum, { price }) => sum + toCents(price ?? 0),
      0,
    ) / 100
  )
}

/** Negative when over budget, null when no budget has been set. */
export function getRemaining(
  state: Pick<BuilderState, 'budget' | 'selection'>,
) {
  if (state.budget === null) return null
  return (toCents(state.budget) - toCents(getTotal(state))) / 100
}

export function getCompatibility({
  selection,
}: Pick<BuilderState, 'selection'>): CheckResult[] {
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
