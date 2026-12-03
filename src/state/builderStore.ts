import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { productSchema, type Product } from '@/catalogue/schemas'
import type { CatalogueView } from '@/catalogue/view'
import { checkBuild, type CheckResult } from '@/compatibility/engine'
import type { BuildSpecs } from '@/compatibility/types'
import {
  buildRequirementsSchema,
  chatMessageSchema,
  type BuildDraft,
  type BuildItem,
  type BuildRequirements,
  type ChatMessage,
  type SavedBuild,
} from '@/types/build'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'
import type { Preferences, Usage } from '@/types/requirements'

export interface SelectedPart {
  product: Product
  /** Lowest price in EUR, refreshed whenever the catalogue is loaded. */
  price?: number
}

export type Selection = Partial<Record<ComponentCategory, SelectedPart>>

interface BuilderState {
  /** The saved build being edited, if it has been saved. */
  buildId: string | null
  name: string
  budget: number | null
  usage: Usage | null
  preferences: Preferences
  selection: Selection
  messages: ChatMessage[]
  /** Chosen parts that have since left the catalogue. */
  removedCount: number
}

interface BuilderActions {
  setBudget: (budget: number) => void
  setUsage: (usage: Usage) => void
  setPreferences: (preferences: Preferences) => void
  /** Adds the part, replacing any other part in its category. */
  selectPart: (product: Product, price?: number) => void
  removePart: (category: ComponentCategory) => void
  setName: (name: string) => void
  setMessages: (messages: ChatMessage[]) => void
  markSaved: (buildId: string) => void
  /** Continues a saved build with current specifications and prices. */
  open: (build: SavedBuild, catalogue: Pick<CatalogueView, 'byId'>) => void
  /** Brings the chosen parts up to date with the catalogue. */
  refresh: (catalogue: Pick<CatalogueView, 'byId'>) => void
  reset: () => void
}

const initialState: BuilderState = {
  buildId: null,
  name: '',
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
  messages: [],
  removedCount: 0,
}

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

const itemsOf = (selection: Selection): BuildItem[] =>
  Object.values(selection).map(({ product, price }) => ({
    productId: product.id,
    price,
  }))

const persistedSchema = z.object({
  buildId: z.string().nullable(),
  name: z.string(),
  budget: z.number().nullable(),
  usage: buildRequirementsSchema.shape.usage.nullable(),
  preferences: buildRequirementsSchema.omit({ budget: true, usage: true }),
  selection: z.partialRecord(
    z.enum(COMPONENT_CATEGORIES),
    z.object({ product: productSchema, price: z.number().optional() }),
  ),
  messages: z.array(chatMessageSchema),
})

export const useBuilderStore = create<BuilderState & BuilderActions>()(
  persist(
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
      setName: (name) => set({ name }),
      setMessages: (messages) => set({ messages }),
      markSaved: (buildId) => set({ buildId }),
      open: ({ id, name, requirements, items, messages }, catalogue) => {
        const { budget, usage, ...preferences } = requirements
        set({
          buildId: id,
          name,
          budget,
          usage,
          preferences,
          messages,
          ...selectItems(items, catalogue),
        })
      },
      refresh: (catalogue) =>
        set(({ selection, removedCount }) => {
          const current = selectItems(itemsOf(selection), catalogue)
          return {
            selection: current.selection,
            removedCount: removedCount + current.removedCount,
          }
        }),
      reset: () => set(initialState),
    }),
    {
      name: 'buildmypc.draft',
      // Stored data may come from an older version, so it is checked first.
      merge: (stored, state) => ({
        ...state,
        ...persistedSchema.safeParse(stored).data,
      }),
    },
  ),
)

/** The current build in the form it is saved in; null before the questionnaire. */
export function toDraft(
  state: BuilderState,
  defaultName: string,
): BuildDraft | null {
  const { buildId, name, budget, usage, preferences, selection, messages } =
    state
  if (budget === null || usage === null) return null
  return {
    id: buildId ?? undefined,
    name: name.trim() || defaultName,
    requirements: { budget, usage, ...preferences },
    items: itemsOf(selection),
    messages,
  }
}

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

/** Whether the saved build already holds everything in the draft. */
export function isSameBuild(draft: BuildDraft, saved: SavedBuild): boolean {
  const ids = ({ items }: BuildDraft) =>
    items
      .map(({ productId }) => productId)
      .sort()
      .join()
  const fields = Object.keys(draft.requirements) as (keyof BuildRequirements)[]
  return (
    draft.name === saved.name &&
    ids(draft) === ids(saved) &&
    draft.messages.length === saved.messages.length &&
    fields.every((key) => draft.requirements[key] === saved.requirements[key])
  )
}
