import { z } from 'zod'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { productSchema, type Product } from '@/catalogue/schemas'
import type { CatalogueView } from '@/catalogue/view'
import { itemsOf, selectItems, type Selection } from '@/state/selection'
import {
  buildRequirementsSchema,
  chatMessageSchema,
  type BuildDraft,
  type BuildRequirements,
  type ChatMessage,
  type SavedBuild,
} from '@/types/build'
import { COMPONENT_CATEGORIES, type ComponentCategory } from '@/types/component'
import type { Preferences, Usage } from '@/types/requirements'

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
