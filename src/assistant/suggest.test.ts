import { expect, test } from 'vitest'
import {
  nextCategory,
  rankCandidates,
  targetPrice,
  type SuggestionInput,
} from '@/assistant/suggest'
import { demoCatalogue } from '@/catalogue/demoData'
import { toView } from '@/catalogue/view'
import { getCompatibility, getTotal, selectItems } from '@/state/selection'
import type { BuildRequirements } from '@/types/build'
import { USAGES } from '@/types/requirements'

const view = toView(demoCatalogue)
const requirements: BuildRequirements = {
  budget: 1200,
  usage: 'gaming',
  cpuPlatform: 'any',
  gpuBrand: 'any',
  priority: 'balanced',
  software: '',
  notes: '',
}
const select = (...ids: string[]) =>
  selectItems(
    ids.map((productId) => ({ productId })),
    view,
  ).selection
const rank = (input: Partial<SuggestionInput>) =>
  rankCandidates({
    listings: view.listings,
    selection: {},
    requirements,
    category: 'cpu',
    ...input,
  }).map(({ listing }) => listing.product.id)

test.each(USAGES)(
  'following the suggestions gives a working %s PC within budget',
  (usage) => {
    const wanted = { ...requirements, usage }
    let selection = {}
    for (let step = 0; step < 8; step += 1) {
      const category = nextCategory(selection, usage)
      if (!category) break
      const [best] = rankCandidates({
        listings: view.listings,
        selection,
        requirements: wanted,
        category,
      })
      const { product, lowest } = best!.listing
      selection = {
        ...selection,
        [category]: { product, price: lowest?.price },
      }
    }
    expect(nextCategory(selection, usage)).toBeUndefined()
    expect(getTotal({ selection })).toBeLessThanOrEqual(wanted.budget)
    const results = getCompatibility({ selection })
    expect(results.length).toBeGreaterThan(8)
    expect(results.filter((r) => r.status === 'incompatible')).toEqual([])
  },
)

test('incompatible parts are never suggested', () => {
  const ids = rank({ selection: select('demo-cpu'), category: 'motherboard' })
  expect(ids).toContain('demo-board')
  expect(ids).not.toContain('demo-board-intel')
})

test('the preferred brand comes first among equals', () => {
  const wanted = { ...requirements, cpuPlatform: 'Intel' as const }
  expect(rank({ requirements: wanted })[0]).toBe('demo-cpu-intel')
})

test('parts no store sells come last', () => {
  expect(rank({ category: 'case' }).at(-1)).toBe('demo-case-glass')
})

test('what is already spent lowers the target, and it is never negative', () => {
  const target = (selection = {}, budget = 1200) =>
    targetPrice({
      listings: view.listings,
      selection,
      requirements: { ...requirements, budget },
      category: 'gpu',
    })
  expect(target(select('demo-cpu-8core'))).toBeLessThan(target())
  expect(target(select('demo-cpu-8core'), 300)).toBe(0)
})

test('a graphics card is optional only with integrated graphics', () => {
  const board = ['demo-board', 'demo-ram']
  const amd = select('demo-cpu', ...board)
  const intel = select('demo-cpu-intel', ...board)
  expect(nextCategory(amd, 'office')).toBe('storage')
  expect(nextCategory(amd, 'gaming')).toBe('gpu')
  expect(nextCategory(intel, 'office')).toBe('gpu')
})
